import React, { useState } from 'react';

const Register = ({moveLeft}) => {

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      if (response.ok) {
        alert('Account created successfully!');
      } else {
        alert(data.message || 'Failed to create account.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred. Please try again.');
    }
  };
    return (
      <div className="register">
        <h1>Welcome!</h1>
        <h4>register now</h4>
        <input
          type="text"
          placeholder="enter your name"
          className="box"
          value={name}
          onChange={(e)=>setName(e.target.value)}
        />
        <br />
        <input
          type="email"
          placeholder="enter your email"
          className="box"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
        />
        <br />
        <input
          type="password"
          placeholder="enter your password"
          className="box"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
        />
        <br />
        <input
          type="password"
          placeholder="re-enter your password"
          className="box"
          value={confirmPassword}
          onChange={(e)=>setConfirmPassword(e.target.value)}
        />
        <br />
        <button className='appbutton'onClick={handleSubmit}> register now</button>
       
        <p>already have an account?</p>
        <button id="bd"  onClick={moveLeft}>login now</button>
      </div>
    );
  };

  export default Register;