import{_ as p,o as e,c as l,a7 as i,j as s,a}from"./chunks/framework.CawFhvtN.js";const t="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/d7c84ea5983645.png",r="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/43398f0723ea4d.png",c="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/8477322158170b.png",o="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/04ce562eceb602.png",u="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/9ff7247bdea8e8.png",d="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/cba6919589bfe8.png",h="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/c33f627605bf2a.png",x=JSON.parse('{"title":"频繁FullGC问题排查","description":"","frontmatter":{"title":"频繁FullGC问题排查","tags":["线上问题排查"]},"headers":[],"relativePath":"posts/article-e0b86ac8feae60.md","filePath":"posts/article-e0b86ac8feae60.md"}'),E={name:"posts/article-e0b86ac8feae60.md"};function m(g,n,C,b,A,v){return e(),l("div",null,[...n[0]||(n[0]=[i('<h1 id="频繁fullgc问题排查" tabindex="-1">频繁FullGC问题排查 <a class="header-anchor" href="#频繁fullgc问题排查" aria-label="Permalink to &quot;频繁FullGC问题排查&quot;">​</a></h1><h3 id="问题发现" tabindex="-1">问题发现 <a class="header-anchor" href="#问题发现" aria-label="Permalink to &quot;问题发现&quot;">​</a></h3><p>通过监控工平台，查看到定价集群存在少量FullGC的情况，FullGC对于程序员来说其实是不能忍的，于是开始排查。</p><p><img src="'+t+'" alt="1680089336683-0c6e8b61-4e89-4128-ad99-b100f3769bee.png"></p><p>监控提示是MetaSpace发生fullGC，Metaspace中的类需要满足什么条件才能够被当成垃圾被卸载回收？</p><p>条件还是比较严苛的，需同时满足如下三个条件的类才会被卸载：</p><ol><li>该类所有的实例都已经被回收；</li><li>加载该类的ClassLoader已经被回收；</li><li>该类对应的java.lang.Class对象没有任何地方被引用。</li></ol><h3 id="问题定位" tabindex="-1">问题定位 <a class="header-anchor" href="#问题定位" aria-label="Permalink to &quot;问题定位&quot;">​</a></h3><p>初步推测是有不停的动态创建类的过程，且有类未被回收；后来考虑到定价中存在轻量的表达式引擎AviatorEvaluator，会存在此过程；</p><p>于是dump出metaspace和heap</p><p><img src="'+r+'" alt="1680089460712-a6c4ba9a-34c5-485f-a6ed-c2605fbd6c76.png"></p><p><img src="'+c+`" alt="1680089495465-20cc538c-ad0a-421a-8c42-363925fe4098.png"></p><p>可以看到，存在非常多的Scrip_\${timestamp}_\${idx}类型的类</p><p>重复加载的类中，Top都是关于lambda表达式的</p><p>且指向了com.googlecode.aviator包 - 表达式引擎</p><p>找到了我的代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span> * 表达式处理工具类</span></span>
<span class="line"><span> *</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>public class ExpressionUtil {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static AviatorEvaluatorInstance aviatorEvaluator = AviatorEvaluator.getInstance();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    static {</span></span>
<span class="line"><span>        aviatorEvaluator.setOption(Options.ALWAYS_PARSE_FLOATING_POINT_NUMBER_INTO_DECIMAL, true);</span></span>
<span class="line"><span>        aviatorEvaluator.setOption(Options.ALWAYS_PARSE_INTEGRAL_NUMBER_INTO_DECIMAL, true);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static boolean verify(String expression, Map&lt;String, Object&gt; params) {</span></span>
<span class="line"><span>        return (Boolean)aviatorEvaluator.compile(expression).execute(params);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 表达式计算</span></span>
<span class="line"><span>     * @param expression 表达式</span></span>
<span class="line"><span>     * @param params 需要替换的表达式参数</span></span>
<span class="line"><span>     * @return calculate result</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    public static BigDecimal calculate(String expression, Map&lt;String, Object&gt; params) {</span></span>
<span class="line"><span>        BigDecimal result = (BigDecimal)aviatorEvaluator.compile(expression).execute(params);</span></span>
<span class="line"><span>        return result.setScale(6, RoundingMode.HALF_UP);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>/**</span></span>
<span class="line"><span>   * Compile a text expression to Expression Object without caching</span></span>
<span class="line"><span>   *</span></span>
<span class="line"><span>   * @param expression</span></span>
<span class="line"><span>   * @return</span></span>
<span class="line"><span>   */</span></span>
<span class="line"><span>public Expression compile(final String expression) {</span></span>
<span class="line"><span>  return compile(expression, false);</span></span>
<span class="line"><span>}</span></span></code></pre></div><ul><li>可以看到，我们在使用表达式引擎时，默认是无缓存的模式进行编译的。</li><li>AviatorEvaluatorInstance实例初始化时，会生成一个AviatorClassLoader类加载器</li></ul><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public final class AviatorEvaluatorInstance {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>  private volatile AviatorClassLoader aviatorClassLoader = initAviatorClassLoader();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>  private AviatorClassLoader initAviatorClassLoader() {</span></span>
<span class="line"><span>    return AccessController.doPrivileged(new PrivilegedAction&lt;AviatorClassLoader&gt;() {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>      @Override</span></span>
<span class="line"><span>      public AviatorClassLoader run() {</span></span>
<span class="line"><span>        return new AviatorClassLoader(AviatorEvaluatorInstance.class.getClassLoader());</span></span>
<span class="line"><span>      }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    });</span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span>  ...   </span></span>
<span class="line"><span>}</span></span></code></pre></div><ul><li>编译过程主要分为如下几步 <ul><li>文法分析</li><li>初始化编码生成器</li><li>语法解析器生成</li><li>语法解析，实例化Class，最终的 Expression 对象</li></ul></li></ul><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span>  * 编译过程</span></span>
<span class="line"><span>**/</span></span>
<span class="line"><span>private Expression innerCompile(final String expression, final String sourceFile,</span></span>
<span class="line"><span>                                final boolean cached) {</span></span>
<span class="line"><span>    // 文法分析</span></span>
<span class="line"><span>    ExpressionLexer lexer = new ExpressionLexer(this, expression);</span></span>
<span class="line"><span>    // 初始化编码生成器</span></span>
<span class="line"><span>    CodeGenerator codeGenerator = newCodeGenerator(sourceFile, cached);</span></span>
<span class="line"><span>    // 语法解析器生成</span></span>
<span class="line"><span>    ExpressionParser parser = new ExpressionParser(this, lexer, codeGenerator);</span></span>
<span class="line"><span>    // 语法解析，实例化Class，最终的 Expression 对象</span></span>
<span class="line"><span>    Expression exp = parser.parse();</span></span>
<span class="line"><span>    if (getOptionValue(Options.TRACE_EVAL).bool) {</span></span>
<span class="line"><span>        ((BaseExpression) exp).setExpression(expression);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    return exp;</span></span>
<span class="line"><span>}</span></span></code></pre></div><ul><li>直接看编码生成器的初始化阶段 <ul><li>首先，获取AviatorClassLoader类型的类加载器</li><li>初始化OptimizeCodeGenerator的编码生成器 <ul><li>类型为ASMCodeGenerator</li><li>classLoader=AviatorClassLoader</li><li>className=&quot;Script_&quot; + System.currentTimeMillis() + &quot;_&quot; + CLASS_COUNTER.getAndIncrement(); - 与metaspace区的类信息吻合</li></ul></li></ul></li></ul><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>// 初始化编码生成器</span></span>
<span class="line"><span>public CodeGenerator newCodeGenerator(final String sourceFile, final boolean cached) {</span></span>
<span class="line"><span>    AviatorClassLoader classLoader = getAviatorClassLoader(cached);</span></span>
<span class="line"><span>    return newCodeGenerator(classLoader, sourceFile);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>/**</span></span>
<span class="line"><span>   * Returns classloader</span></span>
<span class="line"><span>   *</span></span>
<span class="line"><span>   * @return</span></span>
<span class="line"><span>   */</span></span>
<span class="line"><span>public AviatorClassLoader getAviatorClassLoader(final boolean cached) {</span></span>
<span class="line"><span>    if (cached) {</span></span>
<span class="line"><span>        return this.aviatorClassLoader;</span></span>
<span class="line"><span>    } else {</span></span>
<span class="line"><span>        return new AviatorClassLoader(this.getClass().getClassLoader());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>/**</span></span>
<span class="line"><span>   * Returns CodeGenerator</span></span>
<span class="line"><span>   *</span></span>
<span class="line"><span>   * @return</span></span>
<span class="line"><span>   */</span></span>
<span class="line"><span>public CodeGenerator newCodeGenerator(final AviatorClassLoader classLoader,</span></span>
<span class="line"><span>                                      final String sourceFile) {</span></span>
<span class="line"><span>    switch (getOptimizeLevel()) {</span></span>
<span class="line"><span>        case AviatorEvaluator.COMPILE:</span></span>
<span class="line"><span>            ASMCodeGenerator asmCodeGenerator =</span></span>
<span class="line"><span>                new ASMCodeGenerator(this, sourceFile, classLoader, this.traceOutputStream);</span></span>
<span class="line"><span>            asmCodeGenerator.start();</span></span>
<span class="line"><span>            return asmCodeGenerator;</span></span>
<span class="line"><span>        case AviatorEvaluator.EVAL:</span></span>
<span class="line"><span>            // 默认走EVAL</span></span>
<span class="line"><span>            return new OptimizeCodeGenerator(this, sourceFile, classLoader, this.traceOutputStream);</span></span>
<span class="line"><span>        default:</span></span>
<span class="line"><span>            throw new IllegalArgumentException(&quot;Unknow option &quot; + getOptimizeLevel());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public OptimizeCodeGenerator(final AviatorEvaluatorInstance instance, final String sourceFile,</span></span>
<span class="line"><span>                             final ClassLoader classLoader, final OutputStream traceOutStream) {</span></span>
<span class="line"><span>    this.instance = instance;</span></span>
<span class="line"><span>    this.sourceFile = sourceFile;</span></span>
<span class="line"><span>    this.codeGen = new ASMCodeGenerator(instance, sourceFile, (AviatorClassLoader) classLoader,</span></span>
<span class="line"><span>                                        traceOutStream);</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>// 编码生成器，会创建一个匿名的类</span></span>
<span class="line"><span>public ASMCodeGenerator(final AviatorEvaluatorInstance instance, final String sourceFile,</span></span>
<span class="line"><span>      final AviatorClassLoader classLoader, final OutputStream traceOut) {</span></span>
<span class="line"><span>    this.classLoader = classLoader;</span></span>
<span class="line"><span>    this.instance = instance;</span></span>
<span class="line"><span>    this.compileEnv = new Env();</span></span>
<span class="line"><span>    this.sourceFile = sourceFile;</span></span>
<span class="line"><span>    this.compileEnv.setInstance(this.instance);</span></span>
<span class="line"><span>    // Generate inner class name</span></span>
<span class="line"><span>    this.className = &quot;Script_&quot; + System.currentTimeMillis() + &quot;_&quot; + CLASS_COUNTER.getAndIncrement();</span></span>
<span class="line"><span>    // Auto compute frames</span></span>
<span class="line"><span>    this.classWriter = new ClassWriter(ClassWriter.COMPUTE_FRAMES);</span></span>
<span class="line"><span>    // if (trace) {</span></span>
<span class="line"><span>    // this.traceClassVisitor = new TraceClassVisitor(this.clazzWriter, new PrintWriter(traceOut));</span></span>
<span class="line"><span>    // this.classWriter = new CheckClassAdapter(this.traceClassVisitor);</span></span>
<span class="line"><span>    // } else {</span></span>
<span class="line"><span>    // this.classWriter = new CheckClassAdapter(this.clazzWriter);</span></span>
<span class="line"><span>    // }</span></span>
<span class="line"><span>    visitClass();</span></span>
<span class="line"><span>  }</span></span></code></pre></div><ul><li>语法解析器生成 <ul><li>引用编码生成器</li><li>设置解析器，编码生成器引用this</li></ul></li></ul><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>  public ExpressionParser(final AviatorEvaluatorInstance instance, final ExpressionLexer lexer,</span></span>
<span class="line"><span>      final CodeGenerator codeGenerator) {</span></span>
<span class="line"><span>    super();</span></span>
<span class="line"><span>    this.scope = new ScopeInfo(0, 0, 0, 0, false, new ArrayDeque&lt;DepthState&gt;());</span></span>
<span class="line"><span>    this.instance = instance;</span></span>
<span class="line"><span>    this.captureFuncArgs = instance.getOptionValue(Options.CAPTURE_FUNCTION_ARGS).bool;</span></span>
<span class="line"><span>    this.lexer = lexer;</span></span>
<span class="line"><span>    this.lookhead = this.lexer.scan();</span></span>
<span class="line"><span>    if (this.lookhead != null) {</span></span>
<span class="line"><span>      this.parsedTokens++;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    this.featureSet = this.instance.getOptionValue(Options.FEATURE_SET).featureSet;</span></span>
<span class="line"><span>    if (this.lookhead == null) {</span></span>
<span class="line"><span>      reportSyntaxError(&quot;blank script&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    // 引用编码生成器</span></span>
<span class="line"><span>    setCodeGenerator(codeGenerator);</span></span>
<span class="line"><span>    // 设置解析器，编码生成器引用this</span></span>
<span class="line"><span>    getCodeGeneratorWithTimes().setParser(this);</span></span>
<span class="line"><span>  }</span></span></code></pre></div><ul><li>语法解析 <ul><li>实例化ClassExpression类型的对象后返回</li></ul></li></ul><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>  public Expression parse(final boolean reportErrorIfNotEOF) {</span></span>
<span class="line"><span>    StatementType statementType = statements();</span></span>
<span class="line"><span>    if (this.lookhead != null &amp;&amp; reportErrorIfNotEOF) {</span></span>
<span class="line"><span>      if (statementType == StatementType.Ternary) {</span></span>
<span class="line"><span>        reportSyntaxError(&quot;unexpect token &#39;&quot; + currentTokenLexeme()</span></span>
<span class="line"><span>            + &quot;&#39;, maybe forget to insert &#39;;&#39; to complete last expression &quot;);</span></span>
<span class="line"><span>      } else {</span></span>
<span class="line"><span>        reportSyntaxError(&quot;unexpect token &#39;&quot; + currentTokenLexeme() + &quot;&#39;&quot;);</span></span>
<span class="line"><span>      }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    // 实例化</span></span>
<span class="line"><span>    return getCodeGeneratorWithTimes().getResult(true);</span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>  @Override</span></span>
<span class="line"><span>  public Expression getResult(final boolean unboxObject) {</span></span>
<span class="line"><span>    end(unboxObject);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    byte[] bytes = this.classWriter.toByteArray();</span></span>
<span class="line"><span>    try {</span></span>
<span class="line"><span>      Class&lt;?&gt; defineClass =</span></span>
<span class="line"><span>          ClassDefiner.defineClass(this.className, Expression.class, bytes, this.classLoader);</span></span>
<span class="line"><span>      Constructor&lt;?&gt; constructor =</span></span>
<span class="line"><span>          defineClass.getConstructor(AviatorEvaluatorInstance.class, List.class, SymbolTable.class);</span></span>
<span class="line"><span>      ClassExpression exp = (ClassExpression) constructor.newInstance(this.instance,</span></span>
<span class="line"><span>          new ArrayList&lt;String&gt;(this.varTokens.keySet()), this.symbolTable);</span></span>
<span class="line"><span>      exp.setLambdaBootstraps(this.lambdaBootstraps);</span></span>
<span class="line"><span>      exp.setFuncsArgs(this.funcsArgs);</span></span>
<span class="line"><span>      return exp;</span></span>
<span class="line"><span>    } catch (ExpressionRuntimeException e) {</span></span>
<span class="line"><span>      throw e;</span></span>
<span class="line"><span>    } catch (Throwable e) {</span></span>
<span class="line"><span>      if (e.getCause() instanceof ExpressionRuntimeException) {</span></span>
<span class="line"><span>        throw (ExpressionRuntimeException) e.getCause();</span></span>
<span class="line"><span>      }</span></span>
<span class="line"><span>      throw new CompileExpressionErrorException(&quot;define class error&quot;, e);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>  }</span></span></code></pre></div><p>结论就是，<strong>无缓存情况下，每次编译表达式都会生成一个AviatorClassLoader类加载器+一个匿名的Express类型的class，metaspace的空间会逐步占满</strong></p><hr><p><img src="`+o+'" alt="1680091849585-85a8be75-fd21-49ff-ba2b-02fde1a07d1f.png"></p><h3 id="问题解决" tabindex="-1">问题解决 <a class="header-anchor" href="#问题解决" aria-label="Permalink to &quot;问题解决&quot;">​</a></h3><p>解决思路就是官方支持使用缓存的方式。在github上也有人提到过类似的问题。</p><p><img src="'+u+'" alt="1680091876431-e2a4c631-7d40-4b63-8432-fb7f19656e8d.png"></p><ul><li>使用cacheKey的缓存方案 <ul><li>public Expression compile(final String cacheKey, final String expression, final boolean cached)</li></ul></li></ul><p><img src="'+d+'" alt="1680091893999-0e2ded1d-289c-4d31-a86d-e8157a5d7948.png"></p>',35),s("ul",null,[s("li",null,[a("key组装规则 "),s("ul",null,[s("li",{method:""},[a("${product}"),s("em",null,"${priceBaseDTO.code}"),a("${simpleName}_$")])])])],-1),s("p",null,[s("img",{src:h,alt:"1680091893680-d2c76887-5bae-44e7-bfb2-3421adf1fade.png"})],-1),s("h2",{id:"",tabindex:"-1"},[s("a",{class:"header-anchor",href:"#","aria-label":'Permalink to ""'},"​")],-1)])])}const _=p(E,[["render",m]]);export{x as __pageData,_ as default};
