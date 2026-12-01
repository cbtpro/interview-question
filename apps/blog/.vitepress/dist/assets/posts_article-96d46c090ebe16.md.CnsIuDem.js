import{_ as s,o as t,c as n,a7 as p}from"./chunks/framework.CawFhvtN.js";const e="/media/%E5%88%86%E5%B8%83%E5%BC%8F/17716f42f5adb2.jpeg",i="/media/%E5%88%86%E5%B8%83%E5%BC%8F/3b22361d19c26c.jpeg",l="/media/%E5%88%86%E5%B8%83%E5%BC%8F/c9ce49ea001c20.jpeg",o="/media/%E5%88%86%E5%B8%83%E5%BC%8F/b675eb85c9f30c.jpeg",m=JSON.parse('{"title":"Seata的AT模式的实现原理","description":"","frontmatter":{"title":"Seata的AT模式的实现原理","tags":["分布式"]},"headers":[],"relativePath":"posts/article-96d46c090ebe16.md","filePath":"posts/article-96d46c090ebe16.md"}'),r={name:"posts/article-96d46c090ebe16.md"};function u(c,a,h,d,q,k){return t(),n("div",null,[...a[0]||(a[0]=[p('<h1 id="seata的at模式的实现原理" tabindex="-1">Seata的AT模式的实现原理 <a class="header-anchor" href="#seata的at模式的实现原理" aria-label="Permalink to &quot;Seata的AT模式的实现原理&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>Seata 是一个开源的分布式事务解决方案，旨在提供高性能和简单的事务管理服务，用于微服务架构。其中，AT 模式是 Seata 支持的一种事务模式，全称为 Auto-Commit Transaction，也就是自动提交事务模式。</p><p>它是一种无侵入性的事务模式，对于业务开发来说，不需要做代码上面的改造，就可以实现分布式事务。</p><p>Seata中包含了三个组件：</p><ul><li><strong>TC (Transaction Coordinator)</strong>：事务协调器，负责管理全局事务的生命周期，包括开始事务、提交事务和回滚事务。</li><li><strong>TM (Transaction Manager)</strong>：事务管理器，定义事务的范围，负责开启和结束全局事务。</li><li><strong>RM (Resource Manager)</strong>：资源管理器，管理资源对象，如数据库连接，负责资源的注册与释放。</li></ul><p>详见：</p><p><a href="./article-578ca40fdba7d2.html">什么是Seata？他有哪几种模式？</a></p><p><strong>AT 模式基于两阶段提交（2PC）协议进行工作，通过代理数据源的方式，使得本地事务（如数据库事务）与全局事务（跨服务的事务）能够统一管理。</strong></p><p>所谓代理数据源，其实就是在应用自己的Datasource之上做了一层代理，是的原本的JDBC Datasource变成Seate DatasourceProxy，这样就可以在这层代理当中控制SQL语句的提交、回滚等操作。</p><p><img src="'+e+'" alt="17189582311169.jpg"></p><p>在Seata的AT模式中，事务的提交也是分成了2阶段的。</p><h3 id="一阶段" tabindex="-1">一阶段 <a class="header-anchor" href="#一阶段" aria-label="Permalink to &quot;一阶段&quot;">​</a></h3><p>1、RM针对本次要执行的本地事务的SQL进行解析，得到SQL的类型、修改的表以及where条件等信息。</p><p>2、RM 根据 SQL 解析的结果，先进行一次查询，根据查询结果生成相应的 before image（变更前数据快照）。</p><p>3、执行SQL语句进行数据库变更。</p><p>4、再查询一次变更后的记录，作为after image（变更后的数据快照）</p><p>5、把before/after image 以及业务 SQL 相关的信息组成一条回滚日志记录，插入到 UNDO_LOG 表中。</p><p>6、提交前，向 TC 注册分支，并申请表中本次需要修改的所有记录的排他锁。</p><p>7、将业务数据的更新和前面生成的 UNDO LOG 一并提交。</p><p>8、将本地事务的执行结果上报给TC。</p><p><img src="'+i+'" alt="17189586176886.jpg"></p><p>这里依赖的完全是本地事务，基于本地事务的ACID的特性，可以保证业务数据和回滚日志（before/after image）可以在同一个本地事务中被提交。</p><h3 id="二阶段" tabindex="-1">二阶段 <a class="header-anchor" href="#二阶段" aria-label="Permalink to &quot;二阶段&quot;">​</a></h3><p>在一阶段，业务操作完成后，TM 向 TC 发起提交请求。TC 会发起投票请求，询问所有的RM是否可以提交事务。</p><p>那么就会出现2种情况：</p><p><strong>提交事务</strong>：如果所有的 RM 都同意提交，说明他们此时他们的本地事务都已经执行成功了，那么TC就可以释放该全局事务的所有锁，然后异步调用RM清理Undo Log</p><p><img src="'+l+'" alt="17189586260885.jpg"></p><p><strong>回滚事务</strong>：如果任一 RM 投票否决或者出现故障，那么就要协调事务进行回滚。</p><p>1、通过 XID 和 Branch ID 查找到相应的 UNDO LOG 记录。<br> 2、会拿当前数据先跟afterImage进行比较，如果一致，执行第三步。如果不一致则在比较一下当前数据是否和beforeImage，如果一致性，说明未提交成功或者已经回滚了，则无需处理。如果不一致，那么说明有脏数据了，需要抛出异常，人工处理。<br> 3、根据 UNDO LOG 中的before image和业务 SQL 的相关信息生成并执行回滚的语句。<br> 4、执行SQL并提交本地事务。并把本地事务的执行结果上报给 TC。</p><p><img src="'+o+`" alt="17189586626216.jpg"></p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="如何使用at模式" tabindex="-1">如何使用AT模式 <a class="header-anchor" href="#如何使用at模式" aria-label="Permalink to &quot;如何使用AT模式&quot;">​</a></h2><p>AT模式的使用非常简单，就是把Spring中的@Transactional 替换成 @GlobalTransactional，如下面的例子：</p><div class="language-java vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">java</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">@</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">GlobalTransactional</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">public</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> void</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> purchase</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(String userId, String commodityCode, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">int</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> count, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">int</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> money) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    jdbcTemplateA.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">update</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;update stock_tbl set count = count - ? where commodity_code = ?&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">new</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> Object</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">[] {count, commodityCode});</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    jdbcTemplateB.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">update</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;update account_tbl set money = money - ? where user_id = ?&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">new</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> Object</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">[] {money, userId});</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>这里面的jdbcTemplateA和jdbcTemplateB是两个不同的数据源，通过Seata的分布式事务来协调ACID。</p><h2 id="undolog格式" tabindex="-1">undolog格式 <a class="header-anchor" href="#undolog格式" aria-label="Permalink to &quot;undolog格式&quot;">​</a></h2><p>undolog的格式，以下内容来自Seata官网中的例子：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>{</span></span>
<span class="line"><span>	&quot;branchId&quot;: 641789253,</span></span>
<span class="line"><span>	&quot;undoItems&quot;: [{</span></span>
<span class="line"><span>		&quot;afterImage&quot;: {</span></span>
<span class="line"><span>			&quot;rows&quot;: [{</span></span>
<span class="line"><span>				&quot;fields&quot;: [{</span></span>
<span class="line"><span>					&quot;name&quot;: &quot;id&quot;,</span></span>
<span class="line"><span>					&quot;type&quot;: 4,</span></span>
<span class="line"><span>					&quot;value&quot;: 1</span></span>
<span class="line"><span>				}, {</span></span>
<span class="line"><span>					&quot;name&quot;: &quot;name&quot;,</span></span>
<span class="line"><span>					&quot;type&quot;: 12,</span></span>
<span class="line"><span>					&quot;value&quot;: &quot;GTS&quot;</span></span>
<span class="line"><span>				}, {</span></span>
<span class="line"><span>					&quot;name&quot;: &quot;since&quot;,</span></span>
<span class="line"><span>					&quot;type&quot;: 12,</span></span>
<span class="line"><span>					&quot;value&quot;: &quot;2014&quot;</span></span>
<span class="line"><span>				}]</span></span>
<span class="line"><span>			}],</span></span>
<span class="line"><span>			&quot;tableName&quot;: &quot;product&quot;</span></span>
<span class="line"><span>		},</span></span>
<span class="line"><span>		&quot;beforeImage&quot;: {</span></span>
<span class="line"><span>			&quot;rows&quot;: [{</span></span>
<span class="line"><span>				&quot;fields&quot;: [{</span></span>
<span class="line"><span>					&quot;name&quot;: &quot;id&quot;,</span></span>
<span class="line"><span>					&quot;type&quot;: 4,</span></span>
<span class="line"><span>					&quot;value&quot;: 1</span></span>
<span class="line"><span>				}, {</span></span>
<span class="line"><span>					&quot;name&quot;: &quot;name&quot;,</span></span>
<span class="line"><span>					&quot;type&quot;: 12,</span></span>
<span class="line"><span>					&quot;value&quot;: &quot;TXC&quot;</span></span>
<span class="line"><span>				}, {</span></span>
<span class="line"><span>					&quot;name&quot;: &quot;since&quot;,</span></span>
<span class="line"><span>					&quot;type&quot;: 12,</span></span>
<span class="line"><span>					&quot;value&quot;: &quot;2014&quot;</span></span>
<span class="line"><span>				}]</span></span>
<span class="line"><span>			}],</span></span>
<span class="line"><span>			&quot;tableName&quot;: &quot;product&quot;</span></span>
<span class="line"><span>		},</span></span>
<span class="line"><span>		&quot;sqlType&quot;: &quot;UPDATE&quot;</span></span>
<span class="line"><span>	}],</span></span>
<span class="line"><span>	&quot;xid&quot;: &quot;xid:xxx&quot;</span></span>
<span class="line"><span>}</span></span></code></pre></div>`,39)])])}const E=s(r,[["render",u]]);export{m as __pageData,E as default};
