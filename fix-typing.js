const fs = require('fs');
let content = fs.readFileSync('frontend/src/components/AIChatbot.jsx', 'utf8');
// Fix the unclosed typing-indicator span
content = content.replace(
  /<span className="typing-indicator"><span><\/span><span><\/span><span><\/span>\n/,
  '<span className="typing-indicator"><span></span><span></span><span></span>\n'
);
fs.writeFileSync('frontend/src/components/AIChatbot.jsx', content, 'utf8');
console.log('Fixed typing indicator span');
