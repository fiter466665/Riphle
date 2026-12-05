const fs = require('fs');
const path = require('path');

const root = 'c:\\Users\\USER\\Desktop\\تاكيد';
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'admin') continue;
      walk(full);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
}
walk(root);

let changed = 0;
for (const file of files) {
  let text = fs.readFileSync(file, 'utf8');
  const before = text;

  if (!text.includes('navbar.css') && text.includes('</head>')) {
    text = text.replace('</head>', '  <link rel="stylesheet" href="navbar.css">\n</head>');
  }

  if (!text.includes('navbar.js') && text.includes('</body>')) {
    text = text.replace('</body>', '  <script src="navbar.js"></script>\n</body>');
  }

  if (!text.includes('nx-nav-mount')) {
    if (text.includes('<body>')) {
      text = text.replace('<body>', '<body>\n<div id="nx-nav-mount"></div>');
    } else if (text.includes('</body>')) {
      text = text.replace('</body>', '<div id="nx-nav-mount"></div>\n</body>');
    }
  }

  const navRegex = /<nav\b[^>]*>.*?<\/nav>/is;
  if (navRegex.test(text) && !text.includes('id="nx-nav-mount"></div>')) {
    text = text.replace(navRegex, '<div id="nx-nav-mount"></div>', 1);
  }

  if (text !== before) {
    fs.writeFileSync(file, text, 'utf8');
    changed++;
    console.log('updated', path.relative(root, file));
  }
}

console.log('changed', changed);
