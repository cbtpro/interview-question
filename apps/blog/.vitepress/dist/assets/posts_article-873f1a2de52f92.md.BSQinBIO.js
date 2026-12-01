import{_ as a,o as n,c as e,a7 as t}from"./chunks/framework.CawFhvtN.js";const g=JSON.parse('{"title":"Mybatis可以实现动态SQL么？","description":"","frontmatter":{"title":"Mybatis可以实现动态SQL么？","tags":["MyBatis"]},"headers":[],"relativePath":"posts/article-873f1a2de52f92.md","filePath":"posts/article-873f1a2de52f92.md"}'),p={name:"posts/article-873f1a2de52f92.md"};function l(i,s,o,c,r,u){return n(),e("div",null,[...s[0]||(s[0]=[t(`<h1 id="mybatis可以实现动态sql么" tabindex="-1">Mybatis可以实现动态SQL么？ <a class="header-anchor" href="#mybatis可以实现动态sql么" aria-label="Permalink to &quot;Mybatis可以实现动态SQL么？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>可以，动态SQL是指根据不同的条件生成不同的SQL语句，可以避免在编写SQL语句时出现重复的代码，提高代码的复用性和灵活性。</p><p>MyBatis中提供了一些标签来支持动态SQL的生成，常见的几个有：</p><ol><li><strong>if标签</strong>：用于根据条件生成SQL语句的一部分。例如：</li></ol><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;select id=&quot;getUsers&quot; resultType=&quot;User&quot;&gt;</span></span>
<span class="line"><span>  SELECT * FROM user</span></span>
<span class="line"><span>  WHERE</span></span>
<span class="line"><span>    &lt;if test=&quot;name != null and name != &#39;&#39;&quot;&gt;</span></span>
<span class="line"><span>      name like #{name}</span></span>
<span class="line"><span>    &lt;/if&gt;</span></span>
<span class="line"><span>    &lt;if test=&quot;age != null&quot;&gt;</span></span>
<span class="line"><span>      and age = #{age}</span></span>
<span class="line"><span>    &lt;/if&gt;</span></span>
<span class="line"><span>&lt;/select&gt;</span></span></code></pre></div><p>使用if标签判断了查询条件中的name和age是否为空，如果不为空，则在SQL语句中加入相应的条件。</p><ol start="2"><li><strong>choose、when、otherwise标签</strong>：用于根据不同的条件选择不同的SQL语句块。例如：</li></ol><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;select id=&quot;getUsers&quot; resultType=&quot;User&quot;&gt;</span></span>
<span class="line"><span>  SELECT * FROM user</span></span>
<span class="line"><span>  &lt;where&gt;</span></span>
<span class="line"><span>    &lt;choose&gt;</span></span>
<span class="line"><span>      &lt;when test=&quot;name != null and name != &#39;&#39;&quot;&gt;</span></span>
<span class="line"><span>        and name like #{name}</span></span>
<span class="line"><span>      &lt;/when&gt;</span></span>
<span class="line"><span>      &lt;when test=&quot;age != null&quot;&gt;</span></span>
<span class="line"><span>        and age = #{age}</span></span>
<span class="line"><span>      &lt;/when&gt;</span></span>
<span class="line"><span>      &lt;otherwise&gt;</span></span>
<span class="line"><span>        and sex = &#39;M&#39;</span></span>
<span class="line"><span>      &lt;/otherwise&gt;</span></span>
<span class="line"><span>    &lt;/choose&gt;</span></span>
<span class="line"><span>  &lt;/where&gt;</span></span>
<span class="line"><span>&lt;/select&gt;</span></span></code></pre></div><p>使用choose、when、otherwise标签判断了查询条件中的name和age是否为空，如果不为空，则在SQL语句中加入相应的条件；否则加入默认的条件。</p><ol start="3"><li><strong>foreach标签</strong>：用于遍历集合并生成多个SQL语句块。例如：</li></ol><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;update id=&quot;getUsers&quot; parameterType=&quot;List&quot;&gt;</span></span>
<span class="line"><span> SELECT * FROM user</span></span>
<span class="line"><span>  where id in</span></span>
<span class="line"><span>    &lt;foreach collection=&quot;list&quot; item=&quot;user&quot; open=&quot;(&quot; separator=&quot;,&quot; close=&quot;)&quot;&gt;</span></span>
<span class="line"><span>      #{user.id}</span></span>
<span class="line"><span>    &lt;/foreach&gt;</span></span>
<span class="line"><span>&lt;/update&gt;</span></span></code></pre></div><p>使用foreach标签遍历了一个User集合，并根据集合中的元素生成了多个SQL语句块，用于批量更新数据库中的数据。</p><p>除了以上示例中提到的标签外，MyBatis还提供了很多其他的标签来支持动态SQL的生成，可以根据实际需求进行选择和使用。</p>`,14)])])}const h=a(p,[["render",l]]);export{g as __pageData,h as default};
