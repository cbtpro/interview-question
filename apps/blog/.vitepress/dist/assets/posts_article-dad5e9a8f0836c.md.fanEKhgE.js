import{_ as n,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const g=JSON.parse('{"title":"MyBatis-Plus的分页原理是什么？","description":"","frontmatter":{"title":"MyBatis-Plus的分页原理是什么？","tags":["MyBatis"]},"headers":[],"relativePath":"posts/article-dad5e9a8f0836c.md","filePath":"posts/article-dad5e9a8f0836c.md"}'),l={name:"posts/article-dad5e9a8f0836c.md"};function i(t,a,r,o,c,d){return s(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="mybatis-plus的分页原理是什么" tabindex="-1">MyBatis-Plus的分页原理是什么？ <a class="header-anchor" href="#mybatis-plus的分页原理是什么" aria-label="Permalink to &quot;MyBatis-Plus的分页原理是什么？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p><strong>MyBatis-Plus支持分页插件——PaginationInnerInterceptor</strong></p><hr><p><strong>PaginationInnerInterceptor采用的是物理分页方式，物理分页是在数据库中进行分页，即直接在SQL语句中加入LIMIT语句，只查询所需的部分数据。</strong></p><p>物理分页的优点是可以减少内存占用，减轻数据库的负载，缺点是无法对结果进行任意操作，比如说在分页过程中做二次过滤、字段映射、json解析等。</p><p><a href="https://github.com/baomidou/mybatis-plus/blob/3.0/mybatis-plus-extension/src/main/java/com/baomidou/mybatisplus/extension/plugins/inner/PaginationInnerInterceptor.java" target="_blank" rel="noreferrer"><strong>PaginationInnerInterceptor</strong></a>这个分页插件就会自动拦截所有的SQL查询请求，计算分页查询的起始位置和记录数，并在SQL语句中加入LIMIT语句。</p><p>核心的操作在beforeQuery中：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span></span></span>
<span class="line"><span>@Override</span></span>
<span class="line"><span>public void beforeQuery(Executor executor, MappedStatement ms, Object parameter, RowBounds rowBounds, ResultHandler resultHandler, BoundSql boundSql) throws SQLException {</span></span>
<span class="line"><span>    IPage&lt;?&gt; page = ParameterUtils.findPage(parameter).orElse(null);</span></span>
<span class="line"><span>    if (null == page) {</span></span>
<span class="line"><span>        return;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 处理 orderBy 拼接</span></span>
<span class="line"><span>    boolean addOrdered = false;</span></span>
<span class="line"><span>    String buildSql = boundSql.getSql();</span></span>
<span class="line"><span>    List&lt;OrderItem&gt; orders = page.orders();</span></span>
<span class="line"><span>    if (CollectionUtils.isNotEmpty(orders)) {</span></span>
<span class="line"><span>        addOrdered = true;</span></span>
<span class="line"><span>        buildSql = this.concatOrderBy(buildSql, orders);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // size 小于 0 且不限制返回值则不构造分页sql</span></span>
<span class="line"><span>    Long _limit = page.maxLimit() != null ? page.maxLimit() : maxLimit;</span></span>
<span class="line"><span>    if (page.getSize() &lt; 0 &amp;&amp; null == _limit) {</span></span>
<span class="line"><span>        if (addOrdered) {</span></span>
<span class="line"><span>            PluginUtils.mpBoundSql(boundSql).sql(buildSql);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        return;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    handlerLimit(page, _limit);</span></span>
<span class="line"><span>    IDialect dialect = findIDialect(executor);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    final Configuration configuration = ms.getConfiguration();</span></span>
<span class="line"><span>    DialectModel model = dialect.buildPaginationSql(buildSql, page.offset(), page.getSize());</span></span>
<span class="line"><span>    PluginUtils.MPBoundSql mpBoundSql = PluginUtils.mpBoundSql(boundSql);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    List&lt;ParameterMapping&gt; mappings = mpBoundSql.parameterMappings();</span></span>
<span class="line"><span>    Map&lt;String, Object&gt; additionalParameter = mpBoundSql.additionalParameters();</span></span>
<span class="line"><span>    model.consumers(mappings, configuration, additionalParameter);</span></span>
<span class="line"><span>    mpBoundSql.sql(model.getDialectSql());</span></span>
<span class="line"><span>    mpBoundSql.parameterMappings(mappings);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>其中比较关键的就是第31行，buildPaginationSql方法。这里不同的数据库有不同的实现，我们看一下MySQL的实现：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class MySqlDialect implements IDialect {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public DialectModel buildPaginationSql(String originalSql, long offset, long limit) {</span></span>
<span class="line"><span>        StringBuilder sql = new StringBuilder(originalSql).append(&quot; LIMIT &quot;).append(FIRST_MARK);</span></span>
<span class="line"><span>        if (offset != 0L) {</span></span>
<span class="line"><span>            sql.append(StringPool.COMMA).append(SECOND_MARK);</span></span>
<span class="line"><span>            return new DialectModel(sql.toString(), offset, limit).setConsumerChain();</span></span>
<span class="line"><span>        } else {</span></span>
<span class="line"><span>            return new DialectModel(sql.toString(), limit).setConsumer(true);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这段代码就比较好理解了，其实就是在原来的SQL后面拼上<code>LIMIT ?,?</code> ，这样在后续执行的过程中，就可以把offerset和limit赋值给这两个占位符，实现分页查询了。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="使用方法" tabindex="-1">使用方法 <a class="header-anchor" href="#使用方法" aria-label="Permalink to &quot;使用方法&quot;">​</a></h2><p>使用mybatis-plus实现分页，挺简单的，参考以下步骤：</p><p><strong>添加分页插件</strong>：首先，在 MyBatis-Plus 的配置中添加分页插件，在 Spring Boot 应用中，可以这样配置：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Configuration</span></span>
<span class="line"><span>@MapperScan(&quot;scan.your.mapper.package&quot;)</span></span>
<span class="line"><span>public class MybatisPlusConfig {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 添加分页插件</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public MybatisPlusInterceptor mybatisPlusInterceptor() {</span></span>
<span class="line"><span>        MybatisPlusInterceptor interceptor = new MybatisPlusInterceptor();</span></span>
<span class="line"><span>        interceptor.addInnerInterceptor(new PaginationInnerInterceptor(DbType.MYSQL));//如果配置多个插件,切记分页最后添加</span></span>
<span class="line"><span>        return interceptor;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p><strong>编写 Mapper 接口</strong>：定义一个 Mapper 接口，用于执行数据库操作。这个接口不需要特别指定分页相关的方法，MyBatis-Plus 会自动处理。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public interface UserMapper extends BaseMapper&lt;User&gt; {</span></span>
<span class="line"><span>    // 这里可以添加其他数据库操作的方法</span></span>
<span class="line"><span>}</span></span></code></pre></div><p><strong>执行分页查询</strong>：在服务层或者控制器层，使用 MyBatis-Plus 提供的 Page 类来执行分页查询。例如，要查询第 1 页的数据，每页显示 10 条记录，可以这样写：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Autowired</span></span>
<span class="line"><span>private UserMapper userMapper;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public IPage&lt;User&gt; selectUserPage(int currentPage, int pageSize) {</span></span>
<span class="line"><span>    Page&lt;User&gt; page = new Page&lt;&gt;(currentPage, pageSize);</span></span>
<span class="line"><span>    IPage&lt;User&gt; userPage = userMapper.selectPage(page, null);</span></span>
<span class="line"><span>    return userPage;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>selectPage 方法是 MyBatis-Plus 提供的内置方法，用于执行分页查询。null 作为第二个参数表示没有查询条件，即查询所有记录。</p><p>selectPage 方法返回的 IPage 对象包含了分页信息（如当前页码、总页数、每页记录数、总记录数等）和查询结果。</p><p>总页数、总记录数等的统计是在PaginationInnerInterceptor的willDoQuery方法中实现的，具体大家自行看下代码就可以了，比较容易理解，这里就不展开了。</p>`,24)])])}const m=n(l,[["render",i]]);export{g as __pageData,m as default};
