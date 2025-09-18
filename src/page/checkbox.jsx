import './appli.css';

export function Input ({placeholder , value , onChange}) {
    return <>
        <input

        className="input"
         type = "text"
         value = {value}
         placeholder= {placeholder}
         onChange={(e) => onChange(e.target.value)}
        />
        </>
    
}