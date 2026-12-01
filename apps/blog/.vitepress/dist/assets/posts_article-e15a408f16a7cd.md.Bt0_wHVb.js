import{_ as s,o as n,c as p,a7 as l}from"./chunks/framework.CawFhvtN.js";const h=JSON.parse('{"title":"什么是充血模型和贫血模型？","description":"","frontmatter":{"title":"什么是充血模型和贫血模型？","tags":["DDD"]},"headers":[],"relativePath":"posts/article-e15a408f16a7cd.md","filePath":"posts/article-e15a408f16a7cd.md"}'),e={name:"posts/article-e15a408f16a7cd.md"};function i(t,a,c,o,r,d){return n(),p("div",null,[...a[0]||(a[0]=[l(`<h1 id="什么是充血模型和贫血模型" tabindex="-1">什么是充血模型和贫血模型？ <a class="header-anchor" href="#什么是充血模型和贫血模型" aria-label="Permalink to &quot;什么是充血模型和贫血模型？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>充血模型（Domain Driven Design）是一种面向对象的软件设计方法，它强调将业务逻辑封装在领域对象中。</p><p>假设有一个电商网站，需要对商品进行购买、库存管理等操作。在充血模型中，我们可以定义一个Product类来表示商品。Product类会包含商品的属性（例如名称、价格、库存等），并且也会包含一些行为（例如购买商品、更新库存等）。这些行为是直接封装在Product类中的，以便于对商品进行操作。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Product{</span></span>
<span class="line"><span>	private String productName;</span></span>
<span class="line"><span>	private BigDecimal price;</span></span>
<span class="line"><span>	private Long stock;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>	 public void purchase(int quantity) {</span></span>
<span class="line"><span>      if (quantity &gt; stock) {</span></span>
<span class="line"><span>          throw new IllegalArgumentException(&quot;Not enough stock available&quot;);</span></span>
<span class="line"><span>      }</span></span>
<span class="line"><span>      stock -= quantity;</span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span></code></pre></div><p>贫血模型（Anemic Domain Model）则是一种将数据与行为分离的模型，其中数据由对象持有，而行为则由外部服务提供。</p><p>在贫血模型中，Product类可能只包含商品的属性（例如名称、价格、库存等），而行为则由其他类或服务提供。例如，我们可能会创建一个ProductService类来提供购买商品、更新库存等操作，而Product类只用于存储数据。这种方式下，Product类只是一个被动的数据持有者，而没有自己的行为。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Product {</span></span>
<span class="line"><span>    private String name;</span></span>
<span class="line"><span>    private double price;</span></span>
<span class="line"><span>    private int stock;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public Product(String name, double price, int stock) {</span></span>
<span class="line"><span>        this.name = name;</span></span>
<span class="line"><span>        this.price = price;</span></span>
<span class="line"><span>        this.stock = stock;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public String getName() {</span></span>
<span class="line"><span>        return name;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public double getPrice() {</span></span>
<span class="line"><span>        return price;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public int getStock() {</span></span>
<span class="line"><span>        return stock;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class ProductService {</span></span>
<span class="line"><span>    public void purchase(Product product, int quantity) {</span></span>
<span class="line"><span>        if (quantity &gt; product.getStock()) {</span></span>
<span class="line"><span>            throw new IllegalArgumentException(&quot;Not enough stock available&quot;);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        product.setStock(product.getStock() - quantity);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="优缺点及适用场景" tabindex="-1">优缺点及适用场景 <a class="header-anchor" href="#优缺点及适用场景" aria-label="Permalink to &quot;优缺点及适用场景&quot;">​</a></h2><p>充血模型的优点：</p><ol><li><strong>面向对象设计，具有良好的封装性和可维护性。</strong></li><li>领域对象自包含业务逻辑，易于理解和扩展。</li><li>可以避免过度依赖外部服务，提高系统的稳定性。</li></ol><p>充血模型的缺点：</p><ol><li>需要对模型的理解才能更好的开发，上手成本高</li><li>对象间的协作可能增加，导致设计变得复杂。</li><li>对象的状态可能会变得不一致，需要特别注意。</li></ol><p>贫血模型的优点：</p><ol><li><strong>数据与行为分离，降低了对象的复杂度。</strong></li><li>可以提高代码的重用性和可测试性。</li><li>可以更好地利用现有的服务和框架。</li></ol><p>贫血模型的缺点：</p><ol><li><strong>对象缺乏封装性，易于出现耦合性和脆弱性。</strong></li><li>业务逻辑被分散在多个类中，<strong>难以维护和理解。</strong></li><li><strong>过度依赖外部服务，可能导致系统的不稳定性。</strong></li></ol><hr><p>一般来说，对于较小的应用系统或者简单的业务流程，可以使用贫血模型；对于较大的应用系统或者复杂的业务流程，建议使用充血模型。</p>`,21)])])}const g=s(e,[["render",i]]);export{h as __pageData,g as default};
