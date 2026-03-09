import { useState } from 'react';
function SearchBar({ onSearch }) {
  const [input, setInput] = useState('');
  const handleChange = (e) => {
    const value = e.target.value;
    setInput(value);
    onSearch(value);
  };
  return (
    <form className="search-bar" onSubmit={(e) => e.preventDefault()}>
      <div className="search-container">
        <input type="text" value={input} onChange={handleChange} placeholder="Search by name, category, or vendor..." className="search-input" />
      </div>
    </form>
  );
}
export default SearchBar;
