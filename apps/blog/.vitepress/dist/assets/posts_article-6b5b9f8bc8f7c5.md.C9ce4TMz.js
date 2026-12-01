import{_ as s,o as n,c as p,a7 as l}from"./chunks/framework.CawFhvtN.js";const m=JSON.parse('{"title":"jmap命令的作用是什么？","description":"","frontmatter":{"title":"jmap命令的作用是什么？","tags":["其他"]},"headers":[],"relativePath":"posts/article-6b5b9f8bc8f7c5.md","filePath":"posts/article-6b5b9f8bc8f7c5.md"}'),e={name:"posts/article-6b5b9f8bc8f7c5.md"};function i(t,a,o,c,r,u){return n(),p("div",null,[...a[0]||(a[0]=[l(`<h1 id="jmap命令的作用是什么" tabindex="-1">jmap命令的作用是什么？ <a class="header-anchor" href="#jmap命令的作用是什么" aria-label="Permalink to &quot;jmap命令的作用是什么？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>jmap是JDK自带的工具软件，主要用于打印指定Java进程的内存细节。也就是说可以使用jmap生成Heap Dump。<strong>如果程序内存不足或者频繁GC，很有可能存在内存泄露情况，这时候就要借助Java堆Dump查看对象的情况。</strong></p><blockquote><p>堆Dump是反应Java堆使用情况的内存镜像，其中主要包括系统信息、虚拟机属性、完整的线程Dump、所有类和对象的状态等。 一般，在内存不足、GC异常等情况下，我们就会怀疑有内存泄露。这个时候我们就可以制作堆Dump来查看具体情况。分析原因。</p></blockquote><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="使用" tabindex="-1">使用 <a class="header-anchor" href="#使用" aria-label="Permalink to &quot;使用&quot;">​</a></h2><p><strong>用法摘要</strong></p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Usage:</span></span>
<span class="line"><span>    jmap [option] &lt;pid&gt;</span></span>
<span class="line"><span>        (to connect to running process)</span></span>
<span class="line"><span>    jmap [option] &lt;executable &lt;core&gt;</span></span>
<span class="line"><span>        (to connect to a core file)</span></span>
<span class="line"><span>    jmap [option] [server_id@]&lt;remote server IP or hostname&gt;</span></span>
<span class="line"><span>        (to connect to remote debug server)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>where &lt;option&gt; is one of:</span></span>
<span class="line"><span>    &lt;none&gt;               to print same info as Solaris pmap</span></span>
<span class="line"><span>    -heap                to print java heap summary</span></span>
<span class="line"><span>    -histo[:live]        to print histogram of java object heap; if the &quot;live&quot;</span></span>
<span class="line"><span>                         suboption is specified, only count live objects</span></span>
<span class="line"><span>    -permstat            to print permanent generation statistics</span></span>
<span class="line"><span>    -finalizerinfo       to print information on objects awaiting finalization</span></span>
<span class="line"><span>    -dump:&lt;dump-options&gt; to dump java heap in hprof binary format</span></span>
<span class="line"><span>                         dump-options:</span></span>
<span class="line"><span>                           live         dump only live objects; if not specified,</span></span>
<span class="line"><span>                                        all objects in the heap are dumped.</span></span>
<span class="line"><span>                           format=b     binary format</span></span>
<span class="line"><span>                           file=&lt;file&gt;  dump heap to &lt;file&gt;</span></span>
<span class="line"><span>                         Example: jmap -dump:live,format=b,file=heap.bin &lt;pid&gt;</span></span>
<span class="line"><span>    -F                   force. Use with -dump:&lt;dump-options&gt; &lt;pid&gt; or -histo</span></span>
<span class="line"><span>                         to force a heap dump or histogram when &lt;pid&gt; does not</span></span>
<span class="line"><span>                         respond. The &quot;live&quot; suboption is not supported</span></span>
<span class="line"><span>                         in this mode.</span></span>
<span class="line"><span>    -h | -help           to print this help message</span></span>
<span class="line"><span>    -J&lt;flag&gt;             to pass &lt;flag&gt; directly to the runtime system</span></span></code></pre></div><p>指定进程号(pid)的进程 jmap [ option ] 指定核心文件 jmap [ option ] 指定远程调试服务器 jmap [ option ] [server-id@]</p><p>参数：</p><ul><li>option <ul><li>选项参数是互斥的(不可同时使用)。想要使用选项参数，直接跟在命令名称后即可。</li></ul></li><li>pid <ul><li>需要打印配置信息的进程ID。该进程必须是一个Java进程。想要获取运行的Java进程列表，你可以使用jps。</li></ul></li><li>executable <ul><li>产生核心dump的Java可执行文件。</li></ul></li><li>core <ul><li>需要打印配置信息的核心文件。</li></ul></li><li>remote-hostname-or-IP <ul><li>远程调试服务器的(请查看jsadebugd)主机名或IP地址。</li></ul></li><li>server-id <ul><li>可选的唯一id，如果相同的远程主机上运行了多台调试服务器，用此选项参数标识服务器。</li></ul></li></ul><p>选项:</p><ul><li>&lt;no option&gt; <ul><li>如果使用不带选项参数的jmap打印共享对象映射，将会打印目标虚拟机中加载的每个共享对象的起始地址、映射大小以及共享对象文件的路径全称。这与Solaris的pmap工具比较相似。</li></ul></li><li>-dump:[live,]format=b,file=&lt;filename&gt; <ul><li>以hprof二进制格式转储Java堆到指定filename的文件中。live子选项是可选的。如果指定了live子选项，堆中只有活动的对象会被转储。想要浏览heap dump，你可以使用jhat(Java堆分析工具)读取生成的文件。</li></ul></li><li>-finalizerinfo <ul><li>打印等待终结的对象信息。</li></ul></li><li>-heap <ul><li>打印一个堆的摘要信息，包括使用的GC算法、堆配置信息和generation wise heap usage。</li></ul></li><li>-histo[:live] <ul><li>打印堆的柱状图。其中包括每个Java类、对象数量、内存大小(单位：字节)、完全限定的类名。打印的虚拟机内部的类名称将会带有一个&#39;*&#39;前缀。如果指定了live子选项，则只计算活动的对象。</li></ul></li><li>-permstat <ul><li>打印Java堆内存的永久保存区域的类加载器的智能统计信息。对于每个类加载器而言，它的名称、活跃度、地址、父类加载器、它所加载的类的数量和大小都会被打印。此外，包含的字符串数量和大小也会被打印。</li></ul></li><li>-F <ul><li>强制模式。如果指定的pid没有响应，请使用jmap -dump或jmap -histo选项。此模式下，不支持live子选项。</li></ul></li><li>-h <ul><li>打印帮助信息。</li></ul></li><li>-help <ul><li>打印帮助信息。</li></ul></li><li>-J&lt;flag&gt; <ul><li>指定传递给运行jmap的JVM的参数</li></ul></li></ul><h2 id="典型用法" tabindex="-1">典型用法 <a class="header-anchor" href="#典型用法" aria-label="Permalink to &quot;典型用法&quot;">​</a></h2><p><strong>查看java 堆（heap）使用情况</strong>，执行命令： 示例@hos:~/workspace/design_apaas/apaasweb/control/bin$ jmap -heap 31846</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Attaching to process ID 31846, please wait...</span></span>
<span class="line"><span>Debugger attached successfully.</span></span>
<span class="line"><span>Server compiler detected.</span></span>
<span class="line"><span>JVM version is 24.71-b01</span></span>
<span class="line"><span></span></span>
<span class="line"><span>using thread-local object allocation.</span></span>
<span class="line"><span>Parallel GC with 4 thread(s)//GC 方式</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Heap Configuration: //堆内存初始化配置</span></span>
<span class="line"><span>   MinHeapFreeRatio = 0 //对应jvm启动参数-XX:MinHeapFreeRatio设置JVM堆最小空闲比率(default 40)</span></span>
<span class="line"><span>   MaxHeapFreeRatio = 100 //对应jvm启动参数 -XX:MaxHeapFreeRatio设置JVM堆最大空闲比率(default 70)</span></span>
<span class="line"><span>   MaxHeapSize      = 2082471936 (1986.0MB) //对应jvm启动参数-XX:MaxHeapSize=设置JVM堆的最大大小</span></span>
<span class="line"><span>   NewSize          = 1310720 (1.25MB)//对应jvm启动参数-XX:NewSize=设置JVM堆的‘新生代’的默认大小</span></span>
<span class="line"><span>   MaxNewSize       = 17592186044415 MB//对应jvm启动参数-XX:MaxNewSize=设置JVM堆的‘新生代’的最大大小</span></span>
<span class="line"><span>   OldSize          = 5439488 (5.1875MB)//对应jvm启动参数-XX:OldSize=&lt;value&gt;:设置JVM堆的‘老生代’的大小</span></span>
<span class="line"><span>   NewRatio         = 2 //对应jvm启动参数-XX:NewRatio=:‘新生代’和‘老生代’的大小比率</span></span>
<span class="line"><span>   SurvivorRatio    = 8 //对应jvm启动参数-XX:SurvivorRatio=设置年轻代中Eden区与Survivor区的大小比值 </span></span>
<span class="line"><span>   PermSize         = 21757952 (20.75MB)  //对应jvm启动参数-XX:PermSize=&lt;value&gt;:设置JVM堆的‘永生代’的初始大小</span></span>
<span class="line"><span>   MaxPermSize      = 85983232 (82.0MB)//对应jvm启动参数-XX:MaxPermSize=&lt;value&gt;:设置JVM堆的‘永生代’的最大大小</span></span>
<span class="line"><span>   G1HeapRegionSize = 0 (0.0MB)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Heap Usage://堆内存使用情况</span></span>
<span class="line"><span>PS Young Generation</span></span>
<span class="line"><span>Eden Space://Eden区内存分布</span></span>
<span class="line"><span>   capacity = 33030144 (31.5MB)//Eden区总容量</span></span>
<span class="line"><span>   used     = 1524040 (1.4534378051757812MB)  //Eden区已使用</span></span>
<span class="line"><span>   free     = 31506104 (30.04656219482422MB)  //Eden区剩余容量</span></span>
<span class="line"><span>   4.614088270399305% used //Eden区使用比率</span></span>
<span class="line"><span>From Space:  //其中一个Survivor区的内存分布</span></span>
<span class="line"><span>   capacity = 5242880 (5.0MB)</span></span>
<span class="line"><span>   used     = 0 (0.0MB)</span></span>
<span class="line"><span>   free     = 5242880 (5.0MB)</span></span>
<span class="line"><span>   0.0% used</span></span>
<span class="line"><span>To Space:  //另一个Survivor区的内存分布</span></span>
<span class="line"><span>   capacity = 5242880 (5.0MB)</span></span>
<span class="line"><span>   used     = 0 (0.0MB)</span></span>
<span class="line"><span>   free     = 5242880 (5.0MB)</span></span>
<span class="line"><span>   0.0% used</span></span>
<span class="line"><span>PS Old Generation //当前的Old区内存分布</span></span>
<span class="line"><span>   capacity = 86507520 (82.5MB)</span></span>
<span class="line"><span>   used     = 0 (0.0MB)</span></span>
<span class="line"><span>   free     = 86507520 (82.5MB)</span></span>
<span class="line"><span>   0.0% used</span></span>
<span class="line"><span>PS Perm Generation//当前的 “永生代” 内存分布</span></span>
<span class="line"><span>   capacity = 22020096 (21.0MB)</span></span>
<span class="line"><span>   used     = 2496528 (2.3808746337890625MB)</span></span>
<span class="line"><span>   free     = 19523568 (18.619125366210938MB)</span></span>
<span class="line"><span>   11.337498256138392% used</span></span>
<span class="line"><span></span></span>
<span class="line"><span>670 interned Strings occupying 43720 bytes.</span></span></code></pre></div><p><strong>查看堆内存(histogram)中的对象数量及大小</strong>。执行命令： 示例@hos:~/workspace/design_apaas/apaasweb/control/bin$ jmap -histo 3331</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>num     #instances         #bytes  class name</span></span>
<span class="line"><span>编号     个数                字节     类名</span></span>
<span class="line"><span>----------------------------------------------</span></span>
<span class="line"><span>   1:             7        1322080  [I</span></span>
<span class="line"><span>   2:          5603         722368  &lt;methodKlass&gt;</span></span>
<span class="line"><span>   3:          5603         641944  &lt;constMethodKlass&gt;</span></span>
<span class="line"><span>   4:         34022         544352  java.lang.Integer</span></span>
<span class="line"><span>   5:           371         437208  &lt;constantPoolKlass&gt;</span></span>
<span class="line"><span>   6:           336         270624  &lt;constantPoolCacheKlass&gt;</span></span>
<span class="line"><span>   7:           371         253816  &lt;instanceKlassKlass&gt;</span></span></code></pre></div><p>jmap -histo:live 这个命令执行，JVM会先触发gc，然后再统计信息。</p><p><strong>将内存使用的详细情况输出到文件</strong>，执行命令： 示例@hos:~/workspace/design_apaas/apaasweb/control/bin$ jmap -dump:format=b,file=heapDump 6900</p><p>然后用jhat命令可以参看 jhat -port 5000 heapDump 在浏览器中访问：<code>http://localhost:5000/</code> 查看详细信息</p>`,21)])])}const h=s(e,[["render",i]]);export{m as __pageData,h as default};
