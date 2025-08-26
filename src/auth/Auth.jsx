import React, { useState} from "react";
import {supabase} from "../supabaseClient.js";

export const Auth = () => {

    const [isSignedUp, setIsSignedUp] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        if(isSignedUp) {
            const {error:signUpError} = await supabase.auth.signUp({email, password}
            )
            if(signUpError) {
                console.log("Error signing up", signUpError.message);
            }
        }else {
                const {error: signInError} = await supabase.auth.signInWithPassword({email, password})
            if(signInError) {
                console.log("Error signing in", signInError.message);
            }

        }
    }
    return (
        <div className="w-[400px] mx-auto flex-col items-center justify-center gap-4">
            <h2 className="text-2xl mb-4 uppercase">{isSignedUp ? "Sign Up" : "Sign In"}</h2>
            <form onClick={handleSubmit} className="flex flex-col gap-4">
                <input
                    type="text"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="border border-gray-600 rounded p-2"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border border-gray-600 rounded p-2"
                />
                <button type="submit"
                        className="  bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mb-4"
                >{isSignedUp ? "Sign Up" : "Sign In"}</button>
            </form>
            <button onClick={() => {
                setIsSignedUp(!isSignedUp);
            }}
                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"

            >{isSignedUp ? "Switch to Sign Up" : "Switch to Sign Up"}</button>
        </div>
    )
}

