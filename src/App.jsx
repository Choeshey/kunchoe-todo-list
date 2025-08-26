import TaskManager from "./components/TaskManager.jsx";
import {Auth} from "./auth/Auth.jsx";
import "./App.css";
import {useEffect, useState} from "react";
import {supabase} from "./supabaseClient.js";


function App() {

    const [session, setSession] = useState(null);

    const fetchSession = async () => {
        const currentSession = await supabase.auth.getSession();
        console.log(currentSession);
        setSession(currentSession.data.session);
    };

        useEffect(() => {
            fetchSession();

            const {data: authListener} = supabase.auth.onAuthStateChange((event, session) => {setSession(session)});
            return () => {authListener.subscription.unsubscribe();
            };

        },[])

    const SignOut = async () => {
            await supabase.auth.signOut();
    }
    return (
        <> {session ? (
            <>
                <button onClick={SignOut}>Sign Out</button>
                <TaskManager {...{session}} />
                </>
            ) : (

            <Auth/>
            )}
        </>
    );
}

export default App;