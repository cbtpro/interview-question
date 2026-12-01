import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const t="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/bd21a83afd6149.png",b=JSON.parse('{"title":"POI导致内存溢出排查","description":"","frontmatter":{"title":"POI导致内存溢出排查","tags":["线上问题排查"]},"headers":[],"relativePath":"posts/article-94b1c12eef0f5e.md","filePath":"posts/article-94b1c12eef0f5e.md"}'),l={name:"posts/article-94b1c12eef0f5e.md"};function o(i,a,r,c,d,u){return n(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="poi导致内存溢出排查" tabindex="-1">POI导致内存溢出排查 <a class="header-anchor" href="#poi导致内存溢出排查" aria-label="Permalink to &quot;POI导致内存溢出排查&quot;">​</a></h1><h3 id="问题发现" tabindex="-1">问题发现 <a class="header-anchor" href="#问题发现" aria-label="Permalink to &quot;问题发现&quot;">​</a></h3><p>在一个内部平台中，系统提供了一个功能，允许管理员导出报表数据为Excel文件。随着平台用户量的增长和数据量的积累，管理员开始报告导出操作时系统频繁崩溃。</p><p>监控系统显示，在执行导出操作期间，应用服务器的内存使用量急剧上升，最终导致Java虚拟机抛出 OutOfMemoryError 异常。</p><h3 id="问题排查" tabindex="-1">问题排查 <a class="header-anchor" href="#问题排查" aria-label="Permalink to &quot;问题排查&quot;">​</a></h3><p>首先，我们需要确认是哪部分代码或对象导致了内存溢出。这可以通过分析堆转储（Heap Dump）来实现。当 OutOfMemoryError 发生时，可以配置JVM自动生成堆Dump文件，或者使用诸如 jmap 工具手动生成堆Dump。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>-XX:+HeapDumpOnOutOfMemoryError</span></span>
<span class="line"><span></span></span>
<span class="line"><span>配置OOM时自动生成Dump文件</span></span></code></pre></div><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>jmap -dump:live,format=b,file=heapdump.hprof &lt;pid&gt;</span></span></code></pre></div><p>这里面建议在GC前和GC后分别获取Dump，如果只获取一次，一定要知道是GC前的还是GC后的。不然很容易分析错误。</p><p>接下来使用堆分析工具MAT加载和分析 heapdump.hprof 文件。通过分析，我们发现存在大量的 org.apache.poi.xssf.usermodel.XSSFWorkbook 实例占用了大部分堆内存。</p><p><img src="`+t+`" alt="1700378903070-68af4a3c-9227-4f46-8fc4-383639dfcd6a.png"></p><p><em>（当时的分析截图未保存，这个截图是我从网上找的，几乎和我们当时现象一模一样）</em></p><p>定位到使用 Apache POI 的代码部分，发现系统在处理大量数据时，是将所有数据一次性加载到 XSSFWorkbook 对象中的。</p><p>我们的业务代码中确实有使用XSSF的部分代码如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public ByteArrayOutputStream exportData(List&lt;Data&gt; dataList) {</span></span>
<span class="line"><span>    XSSFWorkbook workbook = new XSSFWorkbook();</span></span>
<span class="line"><span>    XSSFSheet sheet = workbook.createSheet(&quot;Data&quot;);</span></span>
<span class="line"><span>  </span></span>
<span class="line"><span>    int rownum = 0;</span></span>
<span class="line"><span>    for (Data data : dataList) {</span></span>
<span class="line"><span>        Row row = sheet.createRow(rownum++);</span></span>
<span class="line"><span>        // ... 填充数据行 ...</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>  </span></span>
<span class="line"><span>    ByteArrayOutputStream out = new ByteArrayOutputStream();</span></span>
<span class="line"><span>    workbook.write(out);</span></span>
<span class="line"><span>    return out;</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="问题解决" tabindex="-1">问题解决 <a class="header-anchor" href="#问题解决" aria-label="Permalink to &quot;问题解决&quot;">​</a></h3><p>问题定位到了，解决起来就简单了。根据下文：</p><p><a href="./article-6cbf663e85a125.html">POI的如何做大文件的写入</a></p><p><a href="./article-ecca61e33ff99f.html">为啥SXSSFWorkbook占用内存更小?</a></p><p>我们知道，可以使用SXSSF来解决这个问题，因为SXSSFWorkbook 这种方式将数据写入临时文件，而不是保留在内存中。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public ByteArrayOutputStream exportData(List&lt;Data&gt; dataList) {</span></span>
<span class="line"><span>		// 使用SXSSFWorkbook，并保留100行数据在内存中，其余写入磁盘</span></span>
<span class="line"><span>    SXSSFWorkbook workbook = new SXSSFWorkbook(100); </span></span>
<span class="line"><span>    Sheet sheet = workbook.createSheet(&quot;Data&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    int rownum = 0;</span></span>
<span class="line"><span>    for (Data data : dataList) {</span></span>
<span class="line"><span>        Row row = sheet.createRow(rownum++);</span></span>
<span class="line"><span>        // ... 填充数据行 ...</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    ByteArrayOutputStream out = new ByteArrayOutputStream();</span></span>
<span class="line"><span>    workbook.write(out);</span></span>
<span class="line"><span>    out.close();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 清除临时文件</span></span>
<span class="line"><span>    workbook.dispose();</span></span>
<span class="line"><span>    return out;</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="后续改进" tabindex="-1">后续改进 <a class="header-anchor" href="#后续改进" aria-label="Permalink to &quot;后续改进&quot;">​</a></h3><p>通过优化后，解决了内存溢出的问题，但是随着文件越来越大，会存在导出实践过长的问题，可以考虑用异步在后台生成报表的方式。这里就不展开了。</p><p>可以参考：</p><p><a href="./article-9f500ab15c78f5.html">基于EasyExcel+线程池解决POI文件导出时的内存溢出及超时问题</a></p>`,25)])])}const m=s(l,[["render",o]]);export{b as __pageData,m as default};
