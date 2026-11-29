import fs from 'node:fs';
import path from 'node:path';

/**
 * Tokenizer / parser to detect duplicate keys in JSON / JSONC without external dependencies.
 */
export function checkJsonDuplicates(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  // Strip comments for JSONC if needed, but preserve string contents
  const stripped = stripComments(content);

  // We can track duplicate keys by using a custom reviver or tokenizer
  const duplicates = [];
  const keyStack = [new Set()];
  let inString = false;
  let isEscaped = false;
  let currentString = '';
  let tokenStartPos = 0;
  let expectingKey = false;
  let colonAfterKey = false;

  // Let's tokenize object keys
  // State machine for JSON objects
  const stack = []; // 'object' | 'array'
  let i = 0;
  let line = 1;
  let col = 1;

  while (i < stripped.length) {
    const char = stripped[i];

    if (char === '\n') {
      line++;
      col = 1;
    } else {
      col++;
    }

    if (inString) {
      if (isEscaped) {
        currentString += char;
        isEscaped = false;
      } else if (char === '\\') {
        isEscaped = true;
        currentString += char;
      } else if (char === '"') {
        inString = false;
        // String ended. Was it an object key?
        // Peek ahead to next non-whitespace to see if ':' follows
        let j = i + 1;
        while (j < stripped.length && /\s/.test(stripped[j])) {
          j++;
        }
        if (stripped[j] === ':' && stack[stack.length - 1] === 'object') {
          // It's a key!
          const currentSet = keyStack[keyStack.length - 1];
          if (currentSet.has(currentString)) {
            duplicates.push({ key: currentString, line, col });
          } else {
            currentSet.add(currentString);
          }
        }
      } else {
        currentString += char;
      }
      i++;
      continue;
    }

    if (char === '"') {
      inString = true;
      currentString = '';
      tokenStartPos = i;
    } else if (char === '{') {
      stack.push('object');
      keyStack.push(new Set());
    } else if (char === '}') {
      stack.pop();
      keyStack.pop();
    } else if (char === '[') {
      stack.push('array');
    } else if (char === ']') {
      stack.pop();
    }

    i++;
  }

  return duplicates;
}

function stripComments(jsonc) {
  let result = '';
  let inStr = false;
  let inLineComment = false;
  let inBlockComment = false;
  let esc = false;

  for (let i = 0; i < jsonc.length; i++) {
    const c = jsonc[i];
    const next = jsonc[i + 1];

    if (inLineComment) {
      if (c === '\n') {
        inLineComment = false;
        result += c;
      }
      continue;
    }

    if (inBlockComment) {
      if (c === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }

    if (inStr) {
      result += c;
      if (esc) {
        esc = false;
      } else if (c === '\\') {
        esc = true;
      } else if (c === '"') {
        inStr = false;
      }
      continue;
    }

    if (c === '"') {
      inStr = true;
      result += c;
      continue;
    }

    if (c === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }

    if (c === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }

    result += c;
  }

  return result;
}

if (process.argv[1] && process.argv[1].endsWith('check-json-duplicates.mjs')) {
  const files = process.argv.slice(2);
  let hasErrors = false;

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf8');
      const stripped = stripComments(content);
      JSON.parse(stripped);
      const duplicates = checkJsonDuplicates(file);
      if (duplicates.length > 0) {
        hasErrors = true;
        console.error(`FAIL: ${file} has duplicate keys: ${duplicates.map((d) => `"${d.key}" at line ${d.line}`).join(', ')}`);
      } else {
        console.log(`PASS: ${file} OK (valid JSON, 0 duplicate keys)`);
      }
    } catch (err) {
      hasErrors = true;
      console.error(`FAIL: ${file} JSON parse error: ${err.message}`);
    }
  }

  process.exit(hasErrors ? 1 : 0);
}
