import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // Fallback jokes for offline use
  const fallbackJokes = [
    "Why don't scientists trust atoms? Because they make up everything!",
    "I told my wife she was drawing her eyebrows too high. She looked surprised.",
    "Why don't eggs tell jokes? They'd crack each other up!",
    "I invented a new word: Plagiarism!",
    "Why did the scarecrow win an award? He was outstanding in his field!",
    "I'm reading a book about anti-gravity. It's impossible to put down!",
    "Did you hear about the mathematician who's afraid of negative numbers? He'll stop at nothing to avoid them!",
    "Why do we tell actors to 'break a leg?' Because every play has a cast!",
    "I used to hate facial hair, but then it grew on me.",
    "Why don't programmers like nature? It has too many bugs!",
    "What do you call a fake noodle? An impasta!",
    "Why did the coffee file a police report? It got mugged!",
    "How do you organize a space party? You planet!",
    "Why don't oysters donate? Because they are shellfish!",
    "What did the ocean say to the beach? Nothing, it just waved!"
  ];

  // State to store the current joke
  const [joke, setJoke] = useState('');
  // State to handle loading status
  const [loading, setLoading] = useState(false);
  // State to handle errors
  const [error, setError] = useState('');

  // Array of different joke APIs to use (ordered by reliability)
  const jokeAPIs = [
    {
      name: 'JokeAPI',
      url: 'https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,religious,political,racist,sexist,explicit&type=single',
      parseJoke: (data) => data.joke,
      priority: 1
    },
    {
      name: 'Dad Joke API',
      url: 'https://icanhazdadjoke.com/',
      options: {
        headers: {
          'Accept': 'application/json'
        }
      },
      parseJoke: (data) => data.joke,
      priority: 2
    },
    {
      name: 'Chuck Norris API',
      url: 'https://api.chucknorris.io/jokes/random',
      parseJoke: (data) => data.value,
      priority: 3
    }
  ];

  // Function to get a random fallback joke
  const getFallbackJoke = () => {
    const randomIndex = Math.floor(Math.random() * fallbackJokes.length);
    return fallbackJokes[randomIndex];
  };

  // Function to try fetching from a single API
  const tryFetchFromAPI = async (api) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout
    
    try {
      const response = await fetch(api.url, {
        ...api.options,
        signal: controller.signal,
        mode: 'cors' // Explicitly set CORS mode
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      const jokeText = api.parseJoke(data);
      
      if (!jokeText) {
        throw new Error('No joke content found in response');
      }
      
      return { success: true, joke: jokeText, apiName: api.name, source: 'api' };
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error('Request timed out');
      }
      throw err;
    }
  };

  // Function to fetch a joke with fallback logic
  const fetchJoke = async () => {
    setLoading(true);
    setError('');
    
    // Try to fetch from APIs first
    for (const api of jokeAPIs) {
      try {
        const result = await tryFetchFromAPI(api);
        setJoke(result.joke);
        setLoading(false);
        return; // Success! Exit the function
      } catch (err) {
        console.warn(`${api.name} failed:`, err.message);
        // Continue to next API
      }
    }
    
    // If all APIs fail, use fallback joke
    try {
      const fallbackJoke = getFallbackJoke();
      setJoke(fallbackJoke);
      setError('Using offline joke (APIs temporarily unavailable)');
    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
    
    setLoading(false);
  };

  // Fetch a joke when the component mounts
  useEffect(() => {
    fetchJoke();
  }, []);

  return (
    <div className="App">
      <div className="container">
        <h1 className="title">😂 Random Joke Generator</h1>
        
        <div className="joke-container">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading a hilarious joke...</p>
            </div>
          ) : error ? (
            <div className="error-message">
              <p>{error}</p>
            </div>
          ) : (
            <div className="joke-display">
              <p>{joke || 'Click the button to get a joke!'}</p>
            </div>
          )}
        </div>
        
        <div className="button-container">
          <button
            onClick={fetchJoke}
            disabled={loading}
            className={`joke-button ${loading ? 'loading' : ''}`}
          >
            {loading ? 'Loading...' : '🎲 Get New Joke'}
          </button>
        </div>
        
        <div className="footer">
          <p>Jokes provided by various APIs</p>
        </div>
      </div>
    </div>
  );
}

export default App;