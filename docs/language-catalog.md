# ytea Language Catalog

> **Auto-generated** from `app.js` by `scripts/gen_catalog.js` — do not edit by hand.
> After a syntax change run `node scripts/gen_catalog.js` (`add_syntax.py` does this automatically).

**123 `#Y//` rules · 131 autocomplete entries**

The "Compiles to" and "Block closer" columns are produced by the real `restructureYToJS()` taken from `app.js`, so they always match the compiler.

## `#Y//` rules

### Comments

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `// comment` | `// comment` | — | — |

### Storage

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `save local "key" as x` | `localStorage.setItem("key", JSON.stringify(x));` | — | `save local "key" as val` — Save value to localStorage |
| `var x = load local "key"` | `let x = JSON.parse(localStorage.getItem("key"));` | — | `var x = load local "key"` — Load value from localStorage |
| `delete local "key"` | `localStorage.removeItem("key");` | — | `delete local "key"` — Remove key from localStorage |
| `save session "key" as x` | `sessionStorage.setItem("key", JSON.stringify(x));` | — | `save session "key" as val` — Save value to sessionStorage |
| `var x = load session "key"` | `let x = JSON.parse(sessionStorage.getItem("key"));` | — | `var x = load session "key"` — Load value from sessionStorage |
| `delete session "key"` | `sessionStorage.removeItem("key");` | — | `delete session "key"` — Remove key from sessionStorage |
| `save cookie "key" as x` | `document.cookie = "key" + '=' + encodeURIComponent(JSON.stringify(x)) + ';path=/;max-age=2592000';` | — | `save cookie "name" as val` — Save a cookie (30 days) |
| `var x = load cookie "key"` | `let x = (() => { const v = document.cookie.split('; ').find(r => r.startsWith("key" + '=')); return v ? JSON.parse(decodeURIComponent(v.split('=')[1])) : null; })();` | — | `var x = load cookie "name"` — Read a cookie value |
| `delete cookie "key"` | `document.cookie = "key" + '=;path=/;max-age=0';` | — | `delete cookie "name"` — Delete a cookie |

### Events

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `on load` | `window.addEventListener('DOMContentLoaded', () => {<br>});` | `});` | `on load` — Run code when the page is ready |
| `once click @id` | `document.getElementById('id').addEventListener('click', (event) => {<br>}, { once: true });` | `}, { once: true });` | `once click @id` — Run once the first time it is clicked |
| `on key "Enter" @id` | `document.getElementById('id').addEventListener('keydown', (event) => {<br>  if (event.key !== "Enter") return;<br>});` | `});` | `on key "Enter" @id` — Run code when a specific key is pressed |
| `on click @id` | `document.getElementById('id').addEventListener('click', (event) => {<br>});` | `});` | `on click @id` — Run code when something is clicked |
| `on quit` | `(() => { let __q = false; const __fn = () => { if (__q) return; __q = true;<br>}; window.addEventListener('pagehide', __fn); window.addEventListener('beforeunload', __fn); })();` | `}; window.addEventListener('pagehide', __fn); window.addEventListener('beforeunload', __fn); })();` | `on quit` — Run code when closing or leaving the page |
| `on key "Enter"` | `window.addEventListener('keydown', (event) => { if (event.key !== "Enter") return;<br>});` | `});` | `on key "Enter" (global)` — Run code when a key is pressed anywhere |
| `on resize` | `window.addEventListener("resize", (event) => {<br>});` | `});` | `on resize / scroll / mousemove` — Run code on a global window event |

### Conditions

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `else if value` | `else if (value) {<br>}` | `}` | `else if condition` — Otherwise try this |
| `else` | `else {<br>}` | `}` | `else` — Otherwise do this |
| `if value` | `if (value) {<br>}` | `}` | `if condition` — Do this only when something is true |

### Loops & timing

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `forever` | `while (true) {<br>}` | `}` | `forever` — Loop forever (break out with stop) |
| `every frame` | `const __tick = () => {<br>}; requestAnimationFrame(__tick);` | `}; requestAnimationFrame(__tick);` | `every frame` — Run indented lines every animation frame |
| `wait 1000` | `setTimeout(() => {<br>}, 1000);` | `}, 1000);` | `wait 1000` — Pause, then run indented lines (ms) |
| `every 1000` | `setInterval(() => {<br>}, 1000);` | `}, 1000);` | `every 1000` — Run indented lines again and again (ms) |
| `repeat 10` | `for (let i = 0; i < 10; i++) {<br>}` | `}` | `repeat count` — Do something many times |
| `for item in list` | `for (const item of list) {<br>}` | `}` | `for item in list` — Go through each thing in a list |
| `until value` | `while (!(value)) {<br>}` | `}` | `until condition` — Keep going until true |
| `while value` | `while (value) {<br>}` | `}` | `while condition` — Keep going while true |

### Functions & flow

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `func name()` | `function name() {<br>}` | `}` | `func name()` — Make a reusable action |
| `function name()` | `function name() {<br>}` | `}` | `function name()` — Alias for func (reusable action) |
| `try` | `try {<br>}` | `}` | `try` — Try something that might fail |
| `catch err` | `catch (err) {<br>}` | `}` | `catch err` — Handle an error from try |
| `stop` | `break;` | — | `stop` — Leave a loop early (break) |
| `skip` | `continue;` | — | `skip` — Skip to the next loop turn (continue) |

### Output & dialogs

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `copy "Hello"` | `navigator.clipboard.writeText("Hello");` | — | `copy text` — Copy text to clipboard |
| `confirm "Really?"` | `alert(confirm("Really?"));` | — | `confirm "question"` — Ask yes/no and show the answer |
| `var x = confirm "Continue?"` | `let x = confirm("Continue?");` | — | `var x = confirm "question"` — Ask yes/no and store true or false |
| `print` | `window.print();` | — | `print` — Open the print dialog |
| `clear console` | `console.clear();` | — | `clear console` — Clear the browser console |
| `warn "Careful"` | `console.warn("Careful");` | — | `warn message` — Print a console warning |
| `error "Broken"` | `console.error("Broken");` | — | `error message` — Print a console error |
| `var x = ask "Your name?"` | `let x = prompt("Your name?");` | — | `var name = value` — Make a box that holds a value |
| `log "Hello"` | `console.log("Hello");` | — | `log message` — Print to the browser console |
| `say "Hi!"` | `alert("Hi!");` | — | `say message` — Show an alert popup |
| `ask "Your name?"` | `prompt("Your name?");` | — | `ask question` — Ask the user and get text back |

### Navigation & browser

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `scroll to @id` | `document.getElementById('id').scrollIntoView({ behavior: 'smooth' });` | — | `scroll to @id` — Smooth scroll to an element |
| `set title to "My Page"` | `window.top.document.title = "My Page";` | — | `set title to text` — Change the browser tab title |
| `open "https://example.com"` | `window.open("https://example.com", "_blank");` | — | `open "url"` — Open a URL in a new tab |
| `go to "https://example.com"` | `window.location.href = "https://example.com";` | — | `go to "url"` — Navigate to a URL |
| `reload` | `location.reload();` | — | `reload` — Reload the page |
| `go back` | `history.back();` | — | `go back` — Go back in history |
| `scroll to top` | `window.scrollTo({ top: m[1] === "top" ? 0 : document.body.scrollHeight, behavior: "smooth" });` | — | `scroll to top / bottom` — Smooth scroll to page top or bottom |
| `play "sound.mp3"` | `new Audio("sound.mp3").play();` | — | `play "sound.mp3"` — Play an audio file |
| `scroll @box by 100 200` | `document.getElementById("box").scrollBy(100, 200);` | — | `scroll @id by x y` — Scroll inside an element by pixels |
| `fetch "https://api.example.com"` | `fetch("https://api.example.com").then(function(r){ return r.json(); }).then(function(d){ console.log(d); }).catch(function(e){ console.error(e); });` | — | `fetch "url"` — Fetch JSON from a URL and log it |
| `post {"a": 1} to "https://api.example.com"` | `fetch("https://api.example.com", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({"a": 1}) }).then(function(r){ return r.json(); }).then(function(d){ console.log(d); }).catch(function(e){ console.error(e); });` | — | `post data to "url"` — Send JSON data to a URL |
| `download "notes.txt" with "hello"` | `(() => { const __a = document.createElement("a"); __a.href = URL.createObjectURL(new Blob(["hello"], { type: "text/plain" })); __a.download = "notes.txt"; __a.click(); URL.revokeObjectURL(__a.href); })();` | — | `download "file.txt" with data` — Download text as a file |
| `fullscreen` | `document.documentElement.requestFullscreen();` | — | `fullscreen` — Enter fullscreen mode |
| `exit fullscreen` | `document.exitFullscreen();` | — | `exit fullscreen` — Leave fullscreen mode |

### DOM – visibility & focus

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `remove @id` | `document.getElementById("id").remove();` | — | `remove @id` — Delete an element from the page |
| `check @id` | `document.getElementById("id").checked = true;` | — | `check @id` — Check a checkbox |
| `uncheck @id` | `document.getElementById("id").checked = false;` | — | `uncheck @id` — Uncheck a checkbox |
| `select @id` | `document.getElementById("id").select();` | — | `select @id` — Select the text of an input |
| `submit @id` | `document.getElementById("id").requestSubmit();` | — | `submit @form` — Submit a form |
| `center @id` | `document.getElementById("id").scrollIntoView({ block: "center", behavior: "smooth" });` | — | `center @id` — Scroll an element to the middle of the screen |
| `show @id` | `document.getElementById('id').style.display = '';` | — | `show @id` — Make an element visible |
| `hide @id` | `document.getElementById('id').style.display = 'none';` | — | `hide @id` — Hide an element |
| `toggle @id` | `(() => { const __el = document.getElementById('id'); __el.style.display = (__el.style.display === 'none') ? '' : 'none'; })();` | — | `toggle @id` — Show if hidden, hide if shown |
| `focus @id` | `document.getElementById('id').focus();` | — | `focus @id` — Put keyboard focus on an element |
| `clear @id` | `(() => { const __el = document.getElementById('id'); if ('value' in __el) __el.value = ''; else __el.textContent = ''; })();` | — | `clear @id` — Clear text / input value |
| `enable @id` | `document.getElementById('id').disabled = false;` | — | `enable @id` — Enable a button or input |
| `disable @id` | `document.getElementById('id').disabled = true;` | — | `disable @id` — Disable a button or input |

### DOM – attributes

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `set attr href of @link to "https://example.com"` | `document.getElementById("link").setAttribute("href", "https://example.com");` | — | `set attr name of @id to` — Set any HTML attribute |
| `remove attr href from @link` | `document.getElementById("link").removeAttribute("href");` | — | `remove attr name from @id` — Remove an HTML attribute |
| `var x = attr href of @link` | `let x = document.getElementById("link").getAttribute("href");` | — | `var x = attr name of @id` — Read an HTML attribute |
| `toggle attr disabled on @button` | `(() => { const __e = document.getElementById("button"); __e.hasAttribute("disabled") ? __e.removeAttribute("disabled") : __e.setAttribute("disabled", ""); })();` | — | `toggle attr name on @id` — Add or remove an attribute |

### DOM – classes

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `set class of @id to value` | `document.getElementById("id").className = value;` | — | `set class of @id to` — Replace all classes of an element |
| `add class "text" to @id` | `document.getElementById('id').classList.add("text");` | — | `add class "x" to @id` — Add a CSS class to an element |
| `remove class "text" from @id` | `document.getElementById('id').classList.remove("text");` | — | `remove class "x" from @id` — Remove a CSS class |
| `toggle class "text" on @id` | `document.getElementById('id').classList.toggle("text");` | — | `toggle class "x" on @id` — Toggle a CSS class |

### DOM – content

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `set html of @id to value` | `document.getElementById("id").innerHTML = value;` | — | `set html of @id to` — Set raw HTML of an element |
| `set placeholder of @id to value` | `document.getElementById("id").placeholder = value;` | — | `set placeholder of @id to` — Change an input placeholder |
| `set src of @id to value` | `document.getElementById("id").src = value;` | — | `set src of @id to` — Change an image or media source |
| `set href of @id to value` | `document.getElementById("id").href = value;` | — | `set href of @id to` — Change a link target |
| `prepend "<b>Hi</b>" to @box` | `document.getElementById("box").insertAdjacentHTML("afterbegin", "<b>Hi</b>");` | — | `prepend text to @id` — Insert HTML at the start of an element |
| `insert "<hr>" before @box` | `document.getElementById("box").insertAdjacentHTML("beforebegin", "<hr>");` | — | `insert html before @id` — Insert HTML right before an element |
| `insert "<hr>" after @box` | `document.getElementById("box").insertAdjacentHTML("afterend", "<hr>");` | — | `insert html after @id` — Insert HTML right after an element |
| `add item "Milk" to @list` | `document.getElementById("list").insertAdjacentHTML("beforeend", "<li>" + "Milk" + "</li>");` | — | `add item text to @list` — Append a list item to a ul or ol |
| `set id of @id to value` | `document.getElementById("id").id = value;` | — | `set id of @id to` — Change the id of an element |
| `set min of @id to value` | `document.getElementById("id").min = value;` | — | `set min of @id to` — Set the min attribute (number input) |
| `set max of @id to value` | `document.getElementById("id").max = value;` | — | `set max of @id to` — Set the max attribute (number input) |
| `set step of @id to value` | `document.getElementById("id").step = value;` | — | `set step of @id to` — Set the step attribute (number input) |
| `add option "Choice 1" to @select` | `document.getElementById("select").insertAdjacentHTML("beforeend", "<option>" + "Choice 1" + "</option>");` | — | `add option "x" to @select` — Add an option to a select |
| `set text of @id to value` | `document.getElementById('id').textContent = value;` | — | `set text of @id to` — Change the text inside an element |
| `set value of @id to value` | `document.getElementById('id').value = value;` | — | `set value of @id to` — Change an input value |
| `append "Hi" to @box` | `document.getElementById('box').textContent += "Hi";` | — | `append text to @id` — Add more text inside an element |

### DOM – style

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `set bg to "#0c100e"` | `document.body.style.background = "#0c100e";` | — | `set bg to color` — Change the page background color |
| `set fg to "#f3faf5"` | `document.body.style.color = "#f3faf5";` | — | `set fg to color` — Change the page text color |
| `set width of @id to value` | `document.getElementById("id").style.width = value;` | — | `set width of @id to` — Set the CSS width of an element |
| `set height of @id to value` | `document.getElementById("id").style.height = value;` | — | `set height of @id to` — Set the CSS height of an element |
| `set opacity of @id to value` | `document.getElementById("id").style.opacity = value;` | — | `set opacity of @id to` — Set transparency (0 to 1) |
| `set color of @id to value` | `document.getElementById("id").style.color = value;` | — | `set color of @id to` — Set the text color of an element |
| `set radius of @id to value` | `document.getElementById("id").style.borderRadius = value;` | — | `set radius of @id to` — Set the border radius (rounded corners) |
| `set font size of @id to value` | `document.getElementById("id").style.fontSize = value;` | — | `set font size of @id to` — Set the font size of an element |
| `rotate @id by value` | `document.getElementById("id").style.rotate = value;` | — | `rotate @id by 10deg` — Rotate an element |
| `set style color of @box to "red"` | `document.getElementById('box').style.color = "red";` | — | `set style prop of @id to` — Change one CSS style from logic |

### Lists & strings

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `var x = split "a,b" by ","` | `let x = ("a,b").split(",");` | — | `var x = split "a,b" by ","` — Split a text into a list |
| `var x = replace "old" in "text" with "new"` | `let x = ("text").split("old").join("new");` | — | `var x = replace "old" in "text" with "new"` — Replace text parts |

### Math & time

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `var x = random 1 to 10` | `let x = Math.floor(Math.random() * (10 - 1 + 1)) + 1;` | — | `var x = random 1 to 10` — Random whole number in a range |

### Variables & values

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `var x=timestamp` | `let x = Date.now();` | — | `var name = value` — Make a box that holds a value |
| `var x=html of @id` | `let x = document.getElementById("id").innerHTML;` | — | `var name = value` — Make a box that holds a value |
| `var x=length of @id` | `let x = document.getElementById("id").textContent.length;` | — | `var name = value` — Make a box that holds a value |
| `var x=length of value` | `let x = (value).length;` | — | `var name = value` — Make a box that holds a value |
| `var x=upper value` | `let x = (value)[({upper:"toUpperCase",lower:"toLowerCase",trim:"trim"})["upper"]]();` | — | `var name = value` — Make a box that holds a value |
| `var x=round value` | `let x = Math.round(value);` | — | `var name = value` — Make a box that holds a value |
| `var x=count of @id` | `let x = document.getElementById("id").children.length;` | — | `var name = value` — Make a box that holds a value |
| `var x=count of value` | `let x = (value).length;` | — | `var name = value` — Make a box that holds a value |
| `var x=first of @id` | `let x = (document.getElementById("id").firstElementChild \|\| { textContent: "" }).textContent;` | — | `var name = value` — Make a box that holds a value |
| `var x=time string` | `let x = new Date().toLocaleTimeString();` | — | `var name = value` — Make a box that holds a value |
| `var x=date string` | `let x = new Date().toLocaleDateString();` | — | `var name = value` — Make a box that holds a value |
| `var x=random item of @id` | `let x = (() => { const __c = document.getElementById("id").children; return __c.length ? __c[Math.floor(Math.random() * __c.length)].textContent : ""; })();` | — | `var name = value` — Make a box that holds a value |
| `var value` | `let value;` | — | `var name = value` — Make a box that holds a value |

### Misc

| ytea | Compiles to | Block closer | Autocomplete |
|---|---|---|---|
| `unless value` | `if (!(value)) {<br>}` | `}` | `unless condition` — Do this only when something is false |

## Built-in expressions (usable inside any `#Y//` line)

| ytea | Compiles to |
|---|---|
| `\btext of @([a-zA-Z0-9_-]+)` | `"document.getElementById('$1').textContent"` |
| `\bvalue of @([a-zA-Z0-9_-]+)` | `"document.getElementById('$1').value"` |
| `("[^"]*"\|'[^']*'\|'[^']*')\|@([a-zA-Z0-9_-]+)` | `(m, q, id) => q \|\| 'document.getElementById('${id}')'` |

## `#UI//`

The UI dialect is tag-based (HTML tags, attributes and `.property(value)` CSS modifiers) and has no per-rule table in `app.js` — see [ui-language.md](ui-language.md) for the full reference.
