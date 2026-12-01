import{_ as a,o as n,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const t="/media/Java%E5%9F%BA%E7%A1%80/be9ed969d34c9f.png",l="/media/Java%E5%9F%BA%E7%A1%80/4321ebc189c564.png",g=JSON.parse('{"title":"什么是深拷贝和浅拷贝？","description":"","frontmatter":{"title":"什么是深拷贝和浅拷贝？","tags":["Java基础"]},"headers":[],"relativePath":"posts/article-4c90d205fc3bcb.md","filePath":"posts/article-4c90d205fc3bcb.md"}'),i={name:"posts/article-4c90d205fc3bcb.md"};function r(o,s,c,d,u,h){return n(),e("div",null,[...s[0]||(s[0]=[p('<h1 id="什么是深拷贝和浅拷贝" tabindex="-1">什么是深拷贝和浅拷贝？ <a class="header-anchor" href="#什么是深拷贝和浅拷贝" aria-label="Permalink to &quot;什么是深拷贝和浅拷贝？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>在计算机内存中，每个对象都有一个地址，这个地址指向对象在内存中存储的位置。当我们使用变量引用一个对象时，实际上是将该对象的地址赋值给变量。因此，如果我们将一个对象复制到另一个变量中，实际上是将对象的地址复制到了这个变量中。</p><p>**浅拷贝是指将一个对象复制到另一个变量中，但是只复制对象的地址，而不是对象本身。也就是说，原始对象和复制对象实际上是共享同一个内存地址的。**因此，如果我们修改了复制对象中的属性或元素，原始对象中对应的属性或元素也会被修改。</p><p><img src="'+t+'" alt="1676783507992-17834cb9-e2a9-4e59-aba7-5153a32a5ef5.png"></p><p>在Java中，我们常用的各种BeanUtils基本也都是浅拷贝的。</p><blockquote><p>适用场景：浅拷贝的好处就是性能比较好，他只需要做一个引用的地址复制即可。当我们希望不同的对象，如对象1和对象2共享部分数据的时候，可以使用浅拷贝。或者对于一些简单的对象，比如没有很复杂的对象嵌套时，就可以用浅拷贝。</p></blockquote><p>**深拷贝是指将一个对象及其所有子对象都复制到另一个变量中，也就是说，它会创建一个全新的对象，并将原始对象中的所有属性或元素都复制到新的对象中。**因此，如果我们修改复制对象中的属性或元素，原始对象中对应的属性或元素不会受到影响。</p><p><img src="'+l+`" alt="1676783597206-2d0338bb-15c2-438e-8692-f17d01aa9fb6.png"></p><p>比如我们有一个User类，然后他的定义如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>class User {</span></span>
<span class="line"><span>    private String name;</span></span>
<span class="line"><span>    private String password;</span></span>
<span class="line"><span>    private Address address;</span></span>
<span class="line"><span>    //省略构造函数和setter/getter</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class Address {</span></span>
<span class="line"><span>    private String province;</span></span>
<span class="line"><span>    private String city;</span></span>
<span class="line"><span>    private String area;</span></span>
<span class="line"><span>    //省略构造函数和setter/getter</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>当我们基于User类的一个对象user1拷贝出一个新的对象user2的时候，不管怎么样，user1和user2都是两个不同的对象，他们的地址也不会一样。但是其中的成员变量Address的话可能就因为深浅拷贝的不同而呈现不同的现象了。</p><p>如果是浅拷贝，那么user2中的address会和user1中的address共享同一个地址，当其中一个修改时，另一个也会受影响。</p><p>如果是深拷贝，那么user2中的address会和user1中的address并不是同一个地址，当其中一个修改时，另一个是不会受影响的。</p><blockquote><p>适用场景：深拷贝的好处就是两个对象完全隔离。当我们需要完全独立的对象副本，且原始对象和副本之间的操作互不影响时，深拷贝是必须的。对于包含嵌套对象或复杂引用关系的对象，通常需要深拷贝以确保所有层级的数据都被复制。</p></blockquote><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="beanutils的浅拷贝" tabindex="-1">BeanUtils的浅拷贝 <a class="header-anchor" href="#beanutils的浅拷贝" aria-label="Permalink to &quot;BeanUtils的浅拷贝&quot;">​</a></h2><p>我们举个实际例子，来看下为啥前面说BeanUtils.copyProperties的过程是浅拷贝。</p><p>先来定义两个类：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Address {</span></span>
<span class="line"><span>    private String province;</span></span>
<span class="line"><span>    private String city;</span></span>
<span class="line"><span>    private String area;</span></span>
<span class="line"><span>    //省略构造函数和setter/getter</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>class User {</span></span>
<span class="line"><span>    private String name;</span></span>
<span class="line"><span>    private String password;</span></span>
<span class="line"><span>    private Address address;</span></span>
<span class="line"><span>    //省略构造函数和setter/getter</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>然后写一段测试代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>User user = new User(&quot;example&quot;, &quot;example&quot;);</span></span>
<span class="line"><span>user.setAddress(new Address(&quot;zhejiang&quot;, &quot;hangzhou&quot;, &quot;binjiang&quot;));</span></span>
<span class="line"><span></span></span>
<span class="line"><span>User newUser = new User();</span></span>
<span class="line"><span>BeanUtils.copyProperties(user, newUser);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>System.out.println(user == newUser);</span></span>
<span class="line"><span>System.out.println(user.getAddress() == newUser.getAddress());</span></span></code></pre></div><p>以上代码输出结果为：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>false</span></span>
<span class="line"><span>true</span></span></code></pre></div><p>即，我们BeanUtils.copyProperties拷贝出来的newUser是一个新的对象，但是，其中的address对象和原来的user中的address对象是同一个对象。</p><p>如果我们修改newUser中的Address对象的值的话，是会同时把user对象中的Address的值也修改了的。可以尝试着修改下newUser中的address对象：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>newUser.getAddress().setCity(&quot;shanghai&quot;);</span></span>
<span class="line"><span>System.out.println(JSON.toJSONString(user));</span></span>
<span class="line"><span>System.out.println(JSON.toJSONString(newUser));</span></span></code></pre></div><p>输出结果：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>{&quot;address&quot;:{&quot;area&quot;:&quot;binjiang&quot;,&quot;city&quot;:&quot;shanghai&quot;,&quot;province&quot;:&quot;zhejiang&quot;},&quot;name&quot;:&quot;example&quot;,&quot;password&quot;:&quot;example&quot;}</span></span>
<span class="line"><span>{&quot;address&quot;:{&quot;area&quot;:&quot;binjiang&quot;,&quot;city&quot;:&quot;shanghai&quot;,&quot;province&quot;:&quot;zhejiang&quot;},&quot;name&quot;:&quot;example&quot;,&quot;password&quot;:&quot;example&quot;}</span></span></code></pre></div><h2 id="" tabindex="-1"><a class="header-anchor" href="#" aria-label="Permalink to &quot;&quot;">​</a></h2><h2 id="实现深拷贝" tabindex="-1">实现深拷贝 <a class="header-anchor" href="#实现深拷贝" aria-label="Permalink to &quot;实现深拷贝&quot;">​</a></h2><p>如何实现深拷贝呢，主要有以下几个方法：</p><h3 id="实现cloneable接口-重写clone" tabindex="-1">实现Cloneable接口，重写clone() <a class="header-anchor" href="#实现cloneable接口-重写clone" aria-label="Permalink to &quot;实现Cloneable接口，重写clone()&quot;">​</a></h3><p>在Object类中定义了一个clone方法，这个方法其实在不重写的情况下，其实也是浅拷贝的。</p><p>如果想要实现深拷贝，就需要重写clone方法，而想要重写clone方法，就必须实现Cloneable，否则会报CloneNotSupportedException异常。</p><p>将上述代码修改下，重写clone方法：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Address implements Cloneable{</span></span>
<span class="line"><span>    private String province;</span></span>
<span class="line"><span>    private String city;</span></span>
<span class="line"><span>    private String area;</span></span>
<span class="line"><span>    //省略构造函数和setter/getter</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public Object clone() throws CloneNotSupportedException {</span></span>
<span class="line"><span>        return super.clone();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>class User implements Cloneable{</span></span>
<span class="line"><span>    private String name;</span></span>
<span class="line"><span>    private String password;</span></span>
<span class="line"><span>    private Address address;</span></span>
<span class="line"><span>    //省略构造函数和setter/getter</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    protected Object clone() throws CloneNotSupportedException {</span></span>
<span class="line"><span>        User user = (User)super.clone();</span></span>
<span class="line"><span>        user.setAddress((Address)address.clone());</span></span>
<span class="line"><span>        return user;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>之后，在执行一下上面的测试代码，就可以发现，这时候newUser中的address对象就是一个新的对象了。</p><p>这种方式就能实现深拷贝，但是问题是如果我们在User中有很多个对象，那么clone方法就写的很长，而且如果后面有修改，在User中新增属性，这个地方也要改。</p><p>那么，有没有什么办法可以不需要修改，一劳永逸呢？</p><h3 id="序列化实现深拷贝" tabindex="-1">序列化实现深拷贝 <a class="header-anchor" href="#序列化实现深拷贝" aria-label="Permalink to &quot;序列化实现深拷贝&quot;">​</a></h3><p>我们可以借助序列化来实现深拷贝。先把对象序列化成流，再从流中反序列化成对象，这样就一定是新的对象了。</p><p>序列化的方式有很多，比如我们可以使用各种JSON工具，把对象序列化成JSON字符串，然后再从字符串中反序列化成对象。</p><p>如使用fastjson实现：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>User newUser = JSON.parseObject(JSON.toJSONString(user), User.class);</span></span></code></pre></div><p>也可实现深拷贝。</p><p>除此之外，还可以使用Apache Commons Lang中提供的SerializationUtils工具实现。</p><p>我们需要修改下上面的User和Address类，使他们实现Serializable接口，否则是无法进行序列化的。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>class User implements Serializable</span></span>
<span class="line"><span>class Address implements Serializable</span></span></code></pre></div><p>然后在需要拷贝的时候：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>User newUser = (User) SerializationUtils.clone(user);</span></span></code></pre></div><p>同样，也可以实现深拷贝啦~！</p>`,52)])])}const v=a(i,[["render",r]]);export{g as __pageData,v as default};
