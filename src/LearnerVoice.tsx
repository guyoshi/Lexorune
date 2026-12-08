import {createContext,useContext} from "react";
import type {ReactNode} from "react";
import {learnerName} from "./lib/learner-voice";
const LearnerVoiceContext=createContext("");
export function LearnerVoiceProvider({name,children}:{name?:string|null;children:ReactNode}){
 return <LearnerVoiceContext.Provider value={learnerName(name)}>{children}</LearnerVoiceContext.Provider>;
}
export function useLearnerName(){return useContext(LearnerVoiceContext);}
