import{_ as a,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const k=JSON.parse('{"title":"泛型中上下界限定符extends和super有什么区别？","description":"","frontmatter":{"title":"泛型中上下界限定符extends和super有什么区别？","tags":["Java基础"]},"headers":[],"relativePath":"posts/article-00bdad783d60aa.md","filePath":"posts/article-00bdad783d60aa.md"}'),i={name:"posts/article-00bdad783d60aa.md"};function l(t,s,c,d,r,h){return n(),p("div",null,[...s[0]||(s[0]=[e(`<h1 id="泛型中上下界限定符extends-和-super有什么区别" tabindex="-1">泛型中上下界限定符extends 和 super有什么区别？ <a class="header-anchor" href="#泛型中上下界限定符extends-和-super有什么区别" aria-label="Permalink to &quot;泛型中上下界限定符extends 和 super有什么区别？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><h3 id="extends" tabindex="-1">extends <a class="header-anchor" href="#extends" aria-label="Permalink to &quot;extends&quot;">​</a></h3><p>&lt;? extends T&gt; 表示类型的上界，表示参数化类型的可能是T 或是 T的子类</p><div class="language-java vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">java</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// 定义一个泛型方法，接受任何继承自Number的类型</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">public</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> &lt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">T extends Number</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&gt;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> void</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> processNumber</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(T number) {</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">    // 在这个方法中，可以安全地调用Number的方法</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    double</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> value </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> number.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">doubleValue</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">    // 其他操作...</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>举个例子，假设我们有一个基本类 <code>Animal</code> 和两个子类 <code>Dog</code> 和 <code>Cat</code>：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>class Animal {</span></span>
<span class="line"><span>    public void makeSound() {}</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>class Dog extends Animal {</span></span>
<span class="line"><span>    public void bark() {}</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>class Cat extends Animal {</span></span>
<span class="line"><span>    public void meow() {}</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>我们可以使用 <code>extends</code> 限定符来定义一个泛型方法，只允许传入 <code>Animal</code> 或其子类：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class GenericExample {</span></span>
<span class="line"><span>    // 泛型方法，类型参数 T 必须是 Animal 或 Animal 的子类</span></span>
<span class="line"><span>    public &lt;T extends Animal&gt; void processAnimal(T animal) {</span></span>
<span class="line"><span>        animal.makeSound();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        GenericExample example = new GenericExample();</span></span>
<span class="line"><span>        </span></span>
<span class="line"><span>        Dog dog = new Dog();</span></span>
<span class="line"><span>        Cat cat = new Cat();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        example.processAnimal(dog); // 合法</span></span>
<span class="line"><span>        example.processAnimal(cat); // 合法</span></span>
<span class="line"><span>        // example.processAnimal(new String());</span><span> // 编译错误</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="super" tabindex="-1">super <a class="header-anchor" href="#super" aria-label="Permalink to &quot;super&quot;">​</a></h3><p>&lt;? super T&gt; 表示类型下界（Java Core中叫超类型限定），表示参数化类型是此类型的超类型（父类型），直至Object</p><div class="language-java vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">java</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// 定义一个泛型方法，接受任何类型的List，并向其中添加元素</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">public</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> &lt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">T</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&gt;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> void</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> addElements</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(List</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&lt;?</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> super</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> T</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> list, T element) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    list.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">add</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(element);</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">    // 其他操作...</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>假设我们需要定义一个方法，向一个 <code>List</code> 中插入元素，这个 <code>List</code> 的泛型类型可以是某个类或该类的父类：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import java.util.List;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class GenericExample {</span></span>
<span class="line"><span>    // 泛型方法，类型参数 T 必须是 Number 或 Number 的父类</span></span>
<span class="line"><span>    public &lt;T&gt; void addNumberToList(List&lt;? super T&gt; list, T number) {</span></span>
<span class="line"><span>        list.add(number);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>    GenericExample example = new GenericExample();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    List&lt;Number&gt; numberList = new ArrayList&lt;&gt;();</span></span>
<span class="line"><span>    example.addNumberToList(numberList, 10); // 合法，Integer 是 Number 的子类</span></span>
<span class="line"><span>    example.addNumberToList(numberList, 10.5); // 合法，Double 是 Number 的子类</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    example.addNumberToList(numberList, &quot;Hello&quot;); // 编译错误，String 不是 Number 的子类</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="pecs-原则" tabindex="-1">PECS 原则 <a class="header-anchor" href="#pecs-原则" aria-label="Permalink to &quot;PECS 原则&quot;">​</a></h3><p>在使用 限定通配符的时候，需要遵守<strong>PECS原则</strong>，即Producer Extends, Consumer Super；上界生产，下界消费。</p><p>如果要从集合中读取类型T的数据，并且不能写入，可以使用 ? extends 通配符；(Producer Extends)，如上面的processNumber方法。</p><p>如果要从集合中写入类型T的数据，并且不需要读取，可以使用 ? super 通配符；(Consumer Super)，如上面的addElements方法</p><blockquote><p>extend的时候是可读取不可写入，那为什么叫上界生产呢？</p><p>因为这个消费者/生产者描述的&lt;集合&gt;，当我们从集合读取的时候，集合是生产者。</p></blockquote><p>如果既要存又要取，那么就不要使用任何通配符。</p><p>综合示例：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import java.util.ArrayList;</span></span>
<span class="line"><span>import java.util.List;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class GenericBoundsExample {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 使用 extends 限定符来读取泛型类型</span></span>
<span class="line"><span>    public static &lt;T extends Comparable&lt;T&gt;&gt; T findMax(List&lt;T&gt; list) {</span></span>
<span class="line"><span>        T max = list.get(0);</span></span>
<span class="line"><span>        for (T element : list) {</span></span>
<span class="line"><span>            if (element.compareTo(max) &gt; 0) {</span></span>
<span class="line"><span>                max = element;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        return max;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 使用 super 限定符来写入泛型类型</span></span>
<span class="line"><span>    public static &lt;T&gt; void addElement(List&lt;? super T&gt; list, T element) {</span></span>
<span class="line"><span>        list.add(element);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        List&lt;Integer&gt; intList = new ArrayList&lt;&gt;();</span></span>
<span class="line"><span>        addElement(intList, 5); // Integer 是 Number 的子类</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        List&lt;Number&gt; numberList = new ArrayList&lt;&gt;();</span></span>
<span class="line"><span>        addElement(numberList, 5); // Integer 是 Number 的子类</span></span>
<span class="line"><span>        addElement(numberList, 5.5); // Double 是 Number 的子类</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        List&lt;String&gt; stringList = new ArrayList&lt;&gt;();</span></span>
<span class="line"><span>        // addElement(stringList, 5);</span><span> // 编译错误，Integer 不是 String 的子类</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        List&lt;Integer&gt; integers = new ArrayList&lt;&gt;();</span></span>
<span class="line"><span>        integers.add(3);</span></span>
<span class="line"><span>        integers.add(7);</span></span>
<span class="line"><span>        integers.add(2);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        Integer max = findMax(integers);</span></span>
<span class="line"><span>        System.out.println(&quot;Max: &quot; + max); // Max: 7</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div>`,22)])])}const u=a(i,[["render",l]]);export{k as __pageData,u as default};
