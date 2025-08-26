import {useEffect, useState, useRef} from "react";
import {supabase} from "../supabaseClient.js";

function TaskManager({session}) {

    const [newTasks, setNewTasks] = useState({title: '', description: ''});
    const [tasks, setTasks] = useState([]);
    const [editDescriptions, setEditDescriptions] = useState({});
    const [taskImage, setTaskImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorText, setErrorText] = useState("");
    const fileInputRef = useRef(null);


// fetch tasks from supabase

    const uploadImage = async (file) => {
        const filePath = `${Date.now()}_${file.name}`;

        const { error } = await supabase.storage
        .from('task-images')
            .upload(filePath, file);
        if (error) {
            console.error("Error uploading image: ", error.message);
            return null;
        }
        const { data } = supabase.storage
            .from('task-images')
            .getPublicUrl(filePath);
        return data.publicUrl;
    }

    const fetchTasks = async () => {
        const { error, data } = await supabase
            .from("tasks")
            .select()
            .eq('email', session.user.email)
            .order("created_at", { ascending: true });

        if (error) {
            console.error("Error reading task: ", error.message);
            return;
        }

        setTasks(data);
    };

    useEffect(() => {
        fetchTasks().then(() => {});
    }, []);

    useEffect(() => {
        const channel = supabase
            .channel('tasks-channel')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'tasks' },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setTasks(prev => [...prev, payload.new]);
                    }
                    if (payload.eventType === 'UPDATE') {
                        setTasks(prev => prev.map(task => task.id === payload.new.id ? payload.new : task));
                    }
                    if (payload.eventType === 'DELETE') {
                        setTasks(prev => prev.filter(task => task.id !== payload.old.id));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);


    // add tasks to supabase

    // 4. Update the handleSubmit to clear state and refresh tasks
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newTasks.title) return; // Do not add empty tasks
        setLoading(true);
        setErrorText("");

        let imageURL = null;
        if (taskImage) {
            imageURL = await uploadImage(taskImage);
        }


        const { error } = await supabase
            .from("tasks")
            .insert({ ...newTasks, email: session.user.email,image_url:imageURL});

        if (error) {
            console.log("Error adding task:", error.message);
            setErrorText(error.message);
            setLoading(false);
            return;
        }

        // Clear form state
        setNewTasks({ title: '', description: '' });
        setErrorText("");
        setTaskImage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        console.log("Task added successfully");
        setLoading(false);
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setTaskImage(e.target.files[0]);
        }

    };

    // 1. Update taskDelete to remove the task from state

    const taskDelete = async (id) => {
        const { error } = await supabase
            .from("tasks")
            .delete()
            .eq("id", id);

        if (error) {
            console.log("Error deleting task:", error.message);
            return;
        }
        console.log("Task deleted successfully");
    };


    // 2. Update the updateTask function

    const updateTask = async (id) => {
        const description = editDescriptions[id];
        if (!description) return; // Don't update if no new description

        const { error } = await supabase
            .from("tasks")
            .update({ description: description })
            .eq("id", id);

        if (error) {
            console.log("Error updating task:", error.message);
            return;
        }

        // Clear the specific edit input state

        setEditDescriptions(prev => {
            const newEdits = {...prev};
            delete newEdits[id];
            return newEdits;
        });
        console.log("Task updated successfully");
    };


    return (
        <div className="w-[600px] p-4 ">
            <h1 className="text-2xl font-light">Kunchoe Task Manager</h1>
            <form onSubmit={handleSubmit} className="flex flex-col mt-6 gap-4">
                {errorText && <p className="p-2 text-red-700 bg-red-100 rounded-md">{errorText}</p>}
                <input
                    type="text"
                    placeholder="Task Title"
                    onChange={(e) => setNewTasks(prev => ({...prev, title: e.target.value}))} value={newTasks.title}
                    className="border border-gray-600 rounded p-2"/>
                <textarea
                    placeholder="Task Description"
                    value={newTasks.description}
                    onChange={(e) => setNewTasks(prev => ({...prev, description: e.target.value}))}
                    className="border border-gray-600 rounded p-2 w-full"
                />

                <input type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} />
                <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400" disabled={loading}>
                    {loading ? 'Adding Task...' : 'Add Task'}
                </button>
            </form>
            <ul className="mt-4 list-none p-0" >
                {tasks.map((task) => (
                    <li key={task.id} className="flex items-center">
                        <div className="flex flex-col justify-between items-center border border-gray-600 rounded p-2 m-1.5 w-full">

                            {task.image_url && <img src={task.image_url} alt="Task" className="w-24 h-24 object-cover rounded-full" />}
                            <h3 className="m-1.5">{task.title}</h3>
                            <p className="m-1.5">{task.description}</p>

                            <div className="flex gap-2">
                                <textarea
                                    className="border border-gray-600 rounded p-0 w-full"
                                    value={editDescriptions[task.id] || ''}
                                    onChange={(e) => setEditDescriptions(prev => ({...prev, [task.id]: e.target.value}))}
                                    placeholder="Edit description"
                                />

                                <button onClick={() => updateTask(task.id)} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">Edit</button>
                                <button onClick={()=>taskDelete(task.id)} className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">Delete</button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}


export default TaskManager;
