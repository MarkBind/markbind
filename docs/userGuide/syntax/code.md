## Code

#### Themes

MarkBind can present formatted code blocks, be it fenced or inline, with either **light** or **dark** themes. The default is dark <trigger for="modal:code-dark-example" trigger="click">_(click for an example)_</trigger>.

<modal header="Dark Code Theme" id="modal:code-dark-example">

<pic src="/images/codeDarkTheme.png" alt="Theme example"></pic>
</modal>

Refer [here](../siteJsonFile.html#style) for configuring MarkBind to use a specific theme for the code blocks.

#### Fenced Code

MarkBind provides several features, some of which are added on top of the existing functionality of Markdown's _fenced code blocks_.

<small>More info: <https://www.markdownguide.org/extended-syntax#fenced-code-blocks></small>

Features:

* Syntax coloring
* Line numbering
* Line highlighting
* Custom colors
* Code block headers

<box type="info">
Tabs (i.e. "\t") are automatically converted to 4 whitespaces by default.
</box>

##### Syntax coloring

To enable syntax coloring, specify a language next to the backticks before the fenced code block.
<div id="main-example">
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```xml
<foo>
  <bar type="name">goo</bar>
</foo>
```
</variable>
</include>
</div>

##### Line numbering

Line numbers are <tooltip content="Line numbers were provided by default in version v3.1.1 and below. To preserve the exact line numbers behavior of sites generated in previous versions, simply set the codeLineNumbers option in site.json to true">hidden by default</tooltip>. To enable line numbers for the entire site by default,
add `"codeLineNumbers": true` to the [`site.json`]({{baseUrl}}/userGuide/siteJsonFile.html#style) file:

```json {highlight-lines="8[:]"}
{
  // ...
  "style": {
    "bootstrapTheme": "bootswatch-cerulean",
    "codeTheme": "light",
    "codeLineNumbers": true // optional, false if omitted
  }
  // code below omitted for brevity
}
```

For each code block, you may also use the `line-numbers` or `no-line-numbers` classes to override the site-wide setting as such:

<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```xml {.line-numbers}
<foo>
  <bar type="name">goo</bar>
</foo>
```
</variable>
</include>

<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```xml {.no-line-numbers}
<foo>
  <bar type="name">goo</bar>
</foo>
```
</variable>
</include>

You can have your line numbers start with a value other than `1` with the `start-from` attribute.

<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```js {start-from=6}
function add(a, b) {
    return a + b;
}
```
</variable>
</include>

##### Line highlighting

You can add the `highlight-lines` attribute to add highlighting to your code block. Refer to the examples
below for a visual demonstration of all the possible ways of highlighting a code block.

**Full text highlight**
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```js {start-from=6 .line-numbers highlight-lines="7, 9"}
function add(a, b) {
    const sum = a + b;
    console.log(`${a} + ${b} = ${sum}`);
    return sum;
}
```
</variable>
</include>

**Substring highlight**
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```js {.line-numbers highlight-lines="1['function'], 2['a'], 2['b'], 4['diff']"}
function subtract(a, b) {
    const diff = a - b;
    console.log(`${a} + ${b} = ${diff}`);
    return diff;
}
```
</variable>
</include>

**Character-bounded highlight**
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```js {.line-numbers highlight-lines="1[0:3], 1[6:10], 2[5:], 3[:6], +4[:6]"}
function multiply(a, b) {
    const product = a * b;
    console.log('Product = ${product}');
    return product;
}
```
</variable>
</include>

**Word-bounded highlight**
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```js {.line-numbers highlight-lines="1[1::3], 1[5::7], 2[2::], 3[::3]"}
// Function returns the distance travelled assuming constant speed
function calculateDistance(speed, time) {
    const distance = speed * time;
    console.log(`Distance travelled = ${distance}`);
    return distance;
}
```
</variable>
</include>

**Full-line highlight**
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```js {start-from=10 .line-numbers highlight-lines="11[:]"}
function add(a, b) {
    return a + b;
}
```
</variable>
</include>

**Sample Combined Usage**
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```java {.line-numbers highlight-lines="1[:],3['Inventory'],3[4::6],4['It\'s designed'],5,6[8:15],6[18:],8[0::2],12[:]-14,16-18,20[12:]-22,24[1::]-26"}
import java.util.List;

// Inventory is a class that stores inventory items in a list.
// It's designed as a thin wrapper on the List interface.
public class Inventory {
    private List<Item> items;

    public int getItemCount(){
        return items.size();
    }

    public bool isEmpty() {
        return items.isEmpty();
    }

    public Item getItem(idx: int) {
        return items.get(idx);
    }

    public void addItem(item: Item) {
        return items.add(item);
    }

    public void removeItem(item: Item) {
        return items.remove(item);
    }
}
```
</variable>
</include>

The value of `highlight-lines` is composed of *highlight rules*, separated by commas.
These rules dictate where and how MarkBind should highlight your code block.

You can specify the highlight rules in many different ways, each is detailed as follows:

Type | Format | Example
-----|--------|--------
**Full text highlight**<br>Highlights the entirety of the text portion of the line | The line numbers as-is (subject to the starting line number set in `start-from`). | `3`, `5`
**Substring highlight**<br>Highlights _all_ occurrences of a substring in the line | `lineNumber[part]`<br><br>_Limitations_: `part` must be wrapped in quotes. If `part` contains a quote, escape it with a backslash (`\`). | `3['Inventory']`,`4['It\'s designed']`
**Character-bounded highlight**<br>Highlights a specific range of characters in the line | `lineNumber[start:end]`, highlights from character position `start` up to (but not including) `end`.<br><br>Character positions start from `0` as the first non-whitespace character, upwards.<br><br>Omit either `start`/`end` to highlight from the start / up to the end, respectively.<br><br>To use absolute positions (i.e. including leading whitespace), add a `+` symbol to the beginning of the rule: `+lineNumber[start:end]` | `19[1:5]`,`30[10:]`,`35[:20]`, `+3[1:4]`
**Word-bounded highlight**<br>Highlights a specific range of words in the line | `lineNumber[start::end]`, highlights from word position `start` up to (but not including) `end`.<br><br>Word positions start from `0` as the first word (sequence of non-whitespace characters), upwards.<br><br>Omit either `start`/`end` to highlight from the start / up to the end, respectively. | `5[2::4]`,`9[1::]`,`11[::5]`
**Full line highlight**<br>Highlights the entirety of the line | `lineNumber[:]` | `7[:]`

Not only a single line, MarkBind is also capable of highlighting ranges of lines in various ways. In general, the syntax
for range highlighting consists of two single line highlight rules as listed above joined by a dash (`-`).

Type | Format | Example
-----|--------|--------
**Ranged full text highlight**<br>Highlights from the first non-whitespace character to the last non-whitespace character | `lineStart-lineEnd` | `2-4`
**Ranged full line highlight**<br>Like ranged full text highlight, but highlights the entirety of the lines | `lineStart[:]-lineEnd` or `lineStart-lineEnd[:]` | `1[:]-5`,`10-12[:]`
**Ranged character-bounded highlight**<br>Highlights the text portion of the lines within the range, but starts/ends at an arbitrary character | `lineStart[start:]-lineEnd` or `lineStart-lineEnd[:end]` | `3[2:]-7`, `4-9[:17]`
**Ranged word-bounded highlight**<br>Like ranged character-bounded highlight, but starts/ends at an arbitrary word | `lineStart[start::]-lineEnd` or `lineStart-lineEnd[::end]` | `16[1::]-20`,`22-24[::3]`

When you generate the site, MarkBind displays a warning in the console for each highlight rule that has incorrect syntax, refers to a line that is not in the code block, or has a range that ends before it starts. MarkBind might ignore such a rule or highlight the wrong text.

##### Custom Colors
On top of line highlighting, you can apply custom colors to inline blocks by appending `@color` to the syntax. This allows you to highlight specific parts of your inline code with different colors. 

There are **two ways** you can specify a color:
1. **Using Color Names**: You can use standard color names like `red`, `green`, `blue`, etc.
2. **Using Hex Codes**: You can also use hex color codes like `#ff0000` (red) or `#00ff00` (green). 

Note:
1. Do note that the color value must be a **valid CSS background style**, limited to **color names** and **hex codes**.
2. A default color will be used if the color is not specified
    - `#e6e6fa` for light theme
    - `#000000` for dark theme

Markbind provides support for the following shorthand colors that work well in both in-built code themes:

Letter | Light Theme                                                                                                                                                 | Dark Theme
--- |-------------------------------------------------------------------------------------------------------------------------------------------------------------| ---
r | <span style="display:inline-block; width:20px; height:20px; background:rgb(255 121 115 / 40%); border-radius:3px; margin-right:5px;"></span> Pale red       | <span style="display:inline-block; width:20px; height:20px; background:rgb(176 13 19 / 70%); border-radius:3px; margin-right:5px;"></span> Deep red
g | <span style="display:inline-block; width:20px; height:20px; background:rgb(0 255 0 / 70%); border-radius:3px; margin-right:5px;"></span> Neon green         | <span style="display:inline-block; width:20px; height:20px; background:rgb(5 102 0 / 70%); border-radius:3px; margin-right:5px;"></span> Forest green
b | <span style="display:inline-block; width:20px; height:20px; background:rgb(124 153 255 / 50%); border-radius:3px; margin-right:5px;"></span> Light blue     | <span style="display:inline-block; width:20px; height:20px; background:rgb(2 38 255 / 70%); border-radius:3px; margin-right:5px;"></span> Royal blue
c | <span style="display:inline-block; width:20px; height:20px; background:rgb(0 255 255 / 60%); border-radius:3px; margin-right:5px;"></span> Aqua cyan        | <span style="display:inline-block; width:20px; height:20px; background:rgb(0 150 150 / 70%); border-radius:3px; margin-right:5px;"></span> Teal cyan
m | <span style="display:inline-block; width:20px; height:20px; background:rgb(255 100 255 / 70%); border-radius:3px; margin-right:5px;"></span> Bright magenta | <span style="display:inline-block; width:20px; height:20px; background:rgb(139 0 139 / 100%); border-radius:3px; margin-right:5px;"></span> Deep magenta
y | <span style="display:inline-block; width:20px; height:20px; background:rgb(255 255 0 / 70%); border-radius:3px; margin-right:5px;"></span> Bright yellow    | <span style="display:inline-block; width:20px; height:20px; background:rgb(150 140 0 / 70%); border-radius:3px; margin-right:5px;"></span> Golden yellow
w | <span style="display:inline-block; width:20px; height:20px; background:rgb(255 255 255 / 100%); border-radius:3px; margin-right:5px;"></span> White         | <span style="display:inline-block; width:20px; height:20px; background:rgb(150 150 150 / 50%); border-radius:3px; margin-right:5px;"></span> Silver grey
k | <span style="display:inline-block; width:20px; height:20px; background:rgb(217 217 217 / 100%); border-radius:3px; margin-right:5px;"></span> Light grey    | <span style="display:inline-block; width:20px; height:20px; background:rgb(0 0 0 / 100%); border-radius:3px; margin-right:5px;"></span> Pure black

Here are some example usage with the same examples as above:

**Using Color Names**:
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```js {.line-numbers highlight-lines="1['function']@yellow, 2['a']@pink, 2['b']@orange, 4['diff']"}
function subtract(a, b) {
    const diff = a - b;
    console.log(`${a} + ${b} = ${diff}`);
    return diff;
}
```
</variable>
</include>

**Using Hex Codes**:
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```js {.line-numbers highlight-lines="1[0:3]@#00ff00, 1[6:10]@#ff00ff, 2[5:]@#e6e6e6, 3[:6]@#0000ff, +4[:6]"}
function multiply(a, b) {
    const product = a * b;
    console.log('Product = ${product}');
    return product;
}
```
</variable>
</include>

**Using Shorthands**:
<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```js {.line-numbers highlight-lines="1[1::3]@y, 1[5::7]@k, 2[2::]@m, 3[::3]"}
// Function returns the distance travelled assuming constant speed
function calculateDistance(speed, time) {
    const distance = speed * time;
    console.log(`Distance travelled = ${distance}`);
    return distance;
}
```
</variable>
</include>

##### Heading
To add a heading, add the attribute `heading` with the heading text as the value, as shown below.

<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```xml {heading="Heading title"}
<foo>
  <bar type="name">goo</bar>
</foo>
```

</variable>
</include>

Headings support inline Markdown, except for `Inline Code` and %%Dim%% text styles.

<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```{heading="**Bold**, _Italic_, ___Bold and Italic___, ~~Strike through~~, ****Super Bold****, !!Underline!!, ==Highlight==, :+1: :exclamation: :x: :construction:<br>We support page breaks"}
<foo></foo>
```
</variable>
</include>

##### Using multiple features

You can also use multiple features together, as shown below.

<include src="codeAndOutputCode.md" boilerplate >
<variable name="code">
```xml {highlight-lines="2" heading="Heading title"}
<foo>
  <bar type="name">goo</bar>
</foo>
```
</variable>
</span>
</include>

##### Copy button

A _copy_ button can be added to code blocks using the `codeBlockCopyButtons` plugin:

<panel type="seamless" header="**User Guide: Using Plugins → Plugin: `codeBlockCopyButtons`**" popup-url="usingPlugins.html#plugin-codeblockcopybuttons">

  <include src="../plugins/codeBlockCopyButtons.md" />

</panel>
<br>

##### Wrap text button

A _wrap text_ button can be added to code blocks using the `codeBlockWrapButtons` plugin:

<panel type="seamless" header="**User Guide: Using Plugins → Plugin: `codeBlockWrapButtons`**" popup-url="usingPlugins.html#plugin-codeblockwrapbuttons">

  <include src="../plugins/codeBlockWrapButtons.md" />

</panel>
<br>

##### Printing optimization

<div id="code-print-optimization">
Markbind enhances the readability of your code blocks for printing by 

- Applying soft wrapping, ensuring code doesn't get cut off
- Adding line numbers to maintain context when wrapping occurs
- Automatically changing dark code theme to light
- Removing [codeBlockCopyButtons]({{baseUrl}}/userGuide/formattingContents.html#copy-button) and [codeBlockWrapButtons]({{baseUrl}}/userGuide/formattingContents.html#wrap-text-button)

<box type="warning" seamless> 
    There are some issues with printing in Firefox. Please use other browsers such as Chrome if these issues persist.
</box>

</div>
<br>

#### Inline Code

##### Syntax coloring

MarkBind can apply syntax-coloring on inline code too.

<include src="codeAndOutput.md" boilerplate >
<variable name="code">
Consider the XML code `<bar type="name">goo</bar>`{.xml},<br>
or the java code `public static void main(String[] args)`{.java}.
</variable>
</include>

{% raw %}

##### Displaying content within curly braces: `{{ content }}`

If your code contains special Nunjucks tags like `{{` or `}}`, use a [raw-endraw block](../tipsAndTricks.html#using-raw-endraw-to-display-content):

```markdown
{% raw %} {{ content }} {% endraw %}
```
{% endraw %}

<div id="short" class="d-none">

````
```xml
<foo>
  <bar type="name">goo</bar>
</foo>
```
````

```
`<bar type="name">goo</bar>`{.xml}
```

</div>

<div id="examples" class="d-none">

```xml
<foo>
  <bar type="name">goo</bar>
</foo>
```

Syntax coloring for inline code: `<bar type="name">goo</bar>`{.xml} too!

</div>
