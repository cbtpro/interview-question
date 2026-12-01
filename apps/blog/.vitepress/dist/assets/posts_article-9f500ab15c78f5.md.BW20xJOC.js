import{_ as a,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const m=JSON.parse('{"title":"基于EasyExcel+线程池解决POI文件导出时的内存溢出及超时问题","description":"","frontmatter":{"title":"基于EasyExcel+线程池解决POI文件导出时的内存溢出及超时问题","tags":["项目难点&亮点"]},"headers":[],"relativePath":"posts/article-9f500ab15c78f5.md","filePath":"posts/article-9f500ab15c78f5.md"}'),l={name:"posts/article-9f500ab15c78f5.md"};function i(t,s,c,r,o,u){return n(),p("div",null,[...s[0]||(s[0]=[e(`<h1 id="基于easyexcel-线程池解决poi文件导出时的内存溢出及超时问题" tabindex="-1">基于EasyExcel+线程池解决POI文件导出时的内存溢出及超时问题 <a class="header-anchor" href="#基于easyexcel-线程池解决poi文件导出时的内存溢出及超时问题" aria-label="Permalink to &quot;基于EasyExcel+线程池解决POI文件导出时的内存溢出及超时问题&quot;">​</a></h1><h3 id="背景" tabindex="-1">背景 <a class="header-anchor" href="#背景" aria-label="Permalink to &quot;背景&quot;">​</a></h3><p>在一个后台管理功能中，需要导出Excel，但是当处理大数据量的Excel文件导出时，常用的Apache POI库可能因其内存占用较高而导致内存溢出问题。同时，数据处理过程可能非常耗时，导致用户等待时间过长或请求超时。为解决这些问题，采用了基于 EasyExcel 和线程池的解决方案。</p><p><a href="./article-94b1c12eef0f5e.html">POI导致内存溢出排查</a></p><h3 id="技术选型" tabindex="-1">技术选型 <a class="header-anchor" href="#技术选型" aria-label="Permalink to &quot;技术选型&quot;">​</a></h3><p>Excel的导出很多种方案，包括了POI、EasyExcel还有Hutool中也有类似的功能。在市面上，用的最多的还是POI和EasyExcel，而在处理大文件这方面，EasyExcel更加适合一些。</p><p>在文件导出过程中，用异步的方式进行，用户不需要在页面一直等待。异步文件生成之后，把文件上传到云存储中，再通知用户去下载即可。</p><p>这里云存储选择阿里云的OSS，线程池异步处理采用@Async</p><p>用户通知这里就是用Spring Mail进行邮件发送即可。</p><h3 id="具体实现" tabindex="-1">具体实现 <a class="header-anchor" href="#具体实现" aria-label="Permalink to &quot;具体实现&quot;">​</a></h3><p>入口是一个Controller，主要接收用户的文件导出请求。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@RestController</span></span>
<span class="line"><span>@RequestMapping(&quot;/export&quot;)</span></span>
<span class="line"><span>public class DataExportController {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    private ExcelExportService exportService;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @GetMapping(&quot;/data&quot;)</span></span>
<span class="line"><span>    public ResponseEntity&lt;String&gt; exportData() {</span></span>
<span class="line"><span>        List&lt;DataModel&gt; data = fetchData();</span></span>
<span class="line"><span>        String fileUrl = exportService.exportDataAsync(data);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        return ResponseEntity.ok(&quot;导出任务开始，文件生成后会通知您下载链接&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private List&lt;DataModel&gt; fetchData() {</span></span>
<span class="line"><span>        // 获取需要导出的数据</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这里做了一些简化，比如筛选条件、以及具体的获取数据部分我都省略了，大家可以根据自己的业务情况来实现。</p><p>下面是导出服务的具体实现:</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Service</span></span>
<span class="line"><span>public class ExcelExportService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Async(&quot;exportExecutor&quot;)</span></span>
<span class="line"><span>    public String exportDataAsync(List&lt;DataModel&gt; data) {</span></span>
<span class="line"><span>        // 生成 Excel 文件并获取 InputStream</span></span>
<span class="line"><span>        InputStream fileContent = generateExcelFile(data);</span></span>
<span class="line"><span>        String fileName = &quot;data_&quot; + System.currentTimeMillis() + &quot;.xlsx&quot;;</span></span>
<span class="line"><span>        </span></span>
<span class="line"><span>        // 上传到 OSS</span></span>
<span class="line"><span>        String fileUrl = ossService.uploadFile(fileName, fileContent);</span></span>
<span class="line"><span>        // 发送邮件</span></span>
<span class="line"><span>        emailService.sendEmail(data.getUserEmail(), &quot;文件导出通知&quot;, &quot;您的文件已导出，下载链接: &quot; + fileUrl);</span></span>
<span class="line"><span>        return fileUrl;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>   private InputStream generateExcelFile(List&lt;DataModel&gt; data) {</span></span>
<span class="line"><span>        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();</span></span>
<span class="line"><span>        try {</span></span>
<span class="line"><span>            ExcelWriterBuilder writerBuilder = EasyExcel.write(outputStream, DataModel.class);</span></span>
<span class="line"><span>            writerBuilder.sheet(&quot;Data&quot;).doWrite(data);</span></span>
<span class="line"><span>        } catch (Exception e) {</span></span>
<span class="line"><span>            // 处理异常</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        return new ByteArrayInputStream(outputStream.toByteArray());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // DataModel 类定义</span></span>
<span class="line"><span>    public static class DataModel {</span></span>
<span class="line"><span>        //省略参数及setter/getter</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这里面用到了@Async来实现一个异步处理，这里主要干了三件事：</p><ul><li>使用EasyExcel生成文件</li><li>OSS上传生成后的文件</li><li>给用户发邮件通知下载地址</li></ul><p>这里为了用到真正的线程池，制定了一个自定义的exportExecutor，实现如下:</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Configuration</span></span>
<span class="line"><span>@EnableAsync</span></span>
<span class="line"><span>public class AsyncExecutorConfig {</span></span>
<span class="line"><span>    @Bean(&quot;exportExecutor&quot;)</span></span>
<span class="line"><span>    public Executor exportExecutor() {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        ThreadFactory namedThreadFactory = new ThreadFactoryBuilder()</span></span>
<span class="line"><span>                .setNameFormat(&quot;registerSuccessExecutor-%d&quot;).build();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        ExecutorService executorService = new ThreadPoolExecutor(10, 20,</span></span>
<span class="line"><span>                0L, TimeUnit.MILLISECONDS,</span></span>
<span class="line"><span>                new LinkedBlockingQueue&lt;Runnable&gt;(1024), namedThreadFactory, new ThreadPoolExecutor.AbortPolicy());</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        return executorService;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span></code></pre></div><p>OSS上传服务部分代码实现如下，依赖阿里云OSS的API进行文件上传：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import com.aliyun.oss.OSS;</span></span>
<span class="line"><span>import com.aliyun.oss.OSSClientBuilder;</span></span>
<span class="line"><span>import com.aliyun.oss.model.PutObjectRequest;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>import java.io.InputStream;</span></span>
<span class="line"><span>import java.net.URL;</span></span>
<span class="line"><span>import java.util.Date;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class OssService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private String endpoint = &quot;&lt;OSS_ENDPOINT&gt;&quot;;</span></span>
<span class="line"><span>    private String accessKeyId = &quot;&lt;ACCESS_KEY_ID&gt;&quot;;</span></span>
<span class="line"><span>    private String accessKeySecret = &quot;&lt;ACCESS_KEY_SECRET&gt;&quot;;</span></span>
<span class="line"><span>    private String bucketName = &quot;&lt;BUCKET_NAME&gt;&quot;;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public String uploadFile(String fileName, InputStream fileContent) {</span></span>
<span class="line"><span>        OSS ossClient = new OSSClientBuilder().build(endpoint, accessKeyId, accessKeySecret);</span></span>
<span class="line"><span>        try {</span></span>
<span class="line"><span>            ossClient.putObject(new PutObjectRequest(bucketName, fileName, fileContent));</span></span>
<span class="line"><span>            // 设置URL过期时间为1小时</span></span>
<span class="line"><span>            Date expiration = new Date(System.currentTimeMillis() + 3600 * 1000);</span></span>
<span class="line"><span>            URL url = ossClient.generatePresignedUrl(bucketName, fileName, expiration);</span></span>
<span class="line"><span>            return url.toString();</span></span>
<span class="line"><span>        } finally {</span></span>
<span class="line"><span>            if (ossClient != null) {</span></span>
<span class="line"><span>                ossClient.shutdown();</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>邮件发送部分实现：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import org.springframework.beans.factory.annotation.Autowired;</span></span>
<span class="line"><span>import org.springframework.mail.javamail.JavaMailSender;</span></span>
<span class="line"><span>import org.springframework.mail.SimpleMailMessage;</span></span>
<span class="line"><span>import org.springframework.stereotype.Service;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Service</span></span>
<span class="line"><span>public class EmailNotificationService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    private JavaMailSender mailSender;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public void sendEmail(String toAddress, String subject, String body) {</span></span>
<span class="line"><span>        SimpleMailMessage message = new SimpleMailMessage();</span></span>
<span class="line"><span>        message.setFrom(&quot;noreply@example.com&quot;);</span></span>
<span class="line"><span>        message.setTo(toAddress);</span></span>
<span class="line"><span>        message.setSubject(subject);</span></span>
<span class="line"><span>        message.setText(body);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        mailSender.send(message);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>还需要一些额外的Spring Mail的配置，配置到<strong>application.properties</strong>：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>spring.mail.host=smtp.example.com</span></span>
<span class="line"><span>spring.mail.port=587</span></span>
<span class="line"><span>spring.mail.username=user@example.com</span></span>
<span class="line"><span>spring.mail.password=yourpassword</span></span>
<span class="line"><span>spring.mail.properties.mail.smtp.auth=true</span></span>
<span class="line"><span>spring.mail.properties.mail.smtp.starttls.enable=true</span></span></code></pre></div><h3 id="学习资料" tabindex="-1">学习资料 <a class="header-anchor" href="#学习资料" aria-label="Permalink to &quot;学习资料&quot;">​</a></h3><p><a href="./article-6cbf663e85a125.html">POI的如何做大文件的写入</a></p><p><a href="./article-0e856b17eee69f.html">为什么不建议直接使用Spring的@Async</a></p>`,28)])])}const g=a(l,[["render",i]]);export{m as __pageData,g as default};
