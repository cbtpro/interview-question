import{_ as s,o as n,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const i="/media/%E9%A1%B9%E7%9B%AE%E9%9A%BE%E7%82%B9&%E4%BA%AE%E7%82%B9/c02317da68db52.png",u=JSON.parse('{"title":"基于Redis的分布式锁，解决短信验证码重复发放等问题","description":"","frontmatter":{"title":"基于Redis的分布式锁，解决短信验证码重复发放等问题","tags":["项目难点&亮点"]},"headers":[],"relativePath":"posts/article-78f9ac13b1fa7a.md","filePath":"posts/article-78f9ac13b1fa7a.md"}'),l={name:"posts/article-78f9ac13b1fa7a.md"};function t(c,a,r,o,d,m){return n(),e("div",null,[...a[0]||(a[0]=[p('<h1 id="基于redis的分布式锁-解决短信验证码重复发放等问题" tabindex="-1">基于Redis的分布式锁，解决短信验证码重复发放等问题 <a class="header-anchor" href="#基于redis的分布式锁-解决短信验证码重复发放等问题" aria-label="Permalink to &quot;基于Redis的分布式锁，解决短信验证码重复发放等问题&quot;">​</a></h1><h3 id="背景" tabindex="-1">背景 <a class="header-anchor" href="#背景" aria-label="Permalink to &quot;背景&quot;">​</a></h3><p>项目中，需要实现一个通过短信验证码进行注册的场景，为了这个过程中1分钟只能发放一次验证码，并且验证码发放后可以验证一次的功能，使用了Redis进行存储。</p><p>主要是为了避免盗刷，避免资金浪费。</p><h3 id="技术选型" tabindex="-1">技术选型 <a class="header-anchor" href="#技术选型" aria-label="Permalink to &quot;技术选型&quot;">​</a></h3><h4 id="验证码生成" tabindex="-1">验证码生成 <a class="header-anchor" href="#验证码生成" aria-label="Permalink to &quot;验证码生成&quot;">​</a></h4><p>验证码的生成，代码中自己可以简单实现一个验证码，发送四位的字母+数字组合即可，这个场景对于全局唯一性要求并不高。也可以用一些开源的验证码生成的框架。</p><h4 id="短信发送" tabindex="-1">短信发送 <a class="header-anchor" href="#短信发送" aria-label="Permalink to &quot;短信发送&quot;">​</a></h4><p>短信验证码的发放，在阿里云上有很多服务，可以实现短信发送。</p><p><a href="https://www.aliyun.com/search?spm=5176.21213303.J_6704733920.6.34b853c98er6CO&amp;k=%E7%9F%AD%E4%BF%A1%E9%AA%8C%E8%AF%81%E7%A0%81&amp;scene=market&amp;page=1" target="_blank" rel="noreferrer">https://www.aliyun.com/search?spm=5176.21213303.J_6704733920.6.34b853c98er6CO&amp;k=%E7%9F%AD%E4%BF%A1%E9%AA%8C%E8%AF%81%E7%A0%81&amp;scene=market&amp;page=1</a></p><p><img src="'+i+`" alt="1693112003377-d243f86d-fc21-4b34-a498-f5de2164bead.png"></p><p>对接都很简单，只需要通过HTTP接口调用即可实现短信发送。</p><h4 id="验证码存储-验证" tabindex="-1">验证码存储&amp;验证 <a class="header-anchor" href="#验证码存储-验证" aria-label="Permalink to &quot;验证码存储&amp;验证&quot;">​</a></h4><p>Redis是一个分布式的缓存，可以把验证码信息临时放到Redis中，借助redis的超时自动删除功能，可以实现5分钟内才能进行验证码的校验的功能。</p><h4 id="防止重复发送" tabindex="-1">防止重复发送 <a class="header-anchor" href="#防止重复发送" aria-label="Permalink to &quot;防止重复发送&quot;">​</a></h4><p>为了防止重复发送，可以在发送验证码的地方，增加一个分布式锁，保证一条消息只会被发送一次。</p><p>为什么要加锁？因为验证码发失败之后，有扫表任务会重新扫出待发送短信进行重试，这个过程中避免短信重新发送，所以对同一个记录加锁。（当然，这不步不做影响也不大，主要是因为短信需要花钱，所以就拦一下）</p><h3 id="你做了什么" tabindex="-1">你做了什么 <a class="header-anchor" href="#你做了什么" aria-label="Permalink to &quot;你做了什么&quot;">​</a></h3><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>  public void sendSmsVerificationCode(@NotBlank String mobile, @NotBlank String type) {</span></span>
<span class="line"><span>      String smsSended = redisTemplate.opsForValue().get(getLimitKey(mobile, type));</span></span>
<span class="line"><span>      if (StrUtil.isNotBlank(smsSended)) {</span></span>
<span class="line"><span>          throw new BizException(&quot;请勿频繁发送验证码&quot;);</span></span>
<span class="line"><span>      }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    	//记录手机号发送过验证码，记录1分钟</span></span>
<span class="line"><span>      redisTemplate.opsForValue().set(getLimitKey(mobile, type), &quot;1&quot;, 60, TimeUnit.SECONDS);</span></span>
<span class="line"><span>    	//使用hutool的工具生成四位随机验证码</span></span>
<span class="line"><span>      String verificationCode = RandomUtil.randomStringUpper(4);</span></span>
<span class="line"><span>    	//把验证码存在Redis中</span></span>
<span class="line"><span>      redisTemplate.opsForValue().set(type + mobile, verificationCode, 60 * 5, TimeUnit.SECONDS);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    	//构建一条发送记录</span></span>
<span class="line"><span>      SmsSendRecord smsSendRecord = new SmsSendRecord(mobile, type, verificationCode);</span></span>
<span class="line"><span>    	//落库保存</span></span>
<span class="line"><span>      smsSendRecordRepo.save(smsSendRecord);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    	//发送短信验证码</span></span>
<span class="line"><span>      smsService.sendSms(smsSendRecord)；</span></span>
<span class="line"><span>  }</span></span></code></pre></div><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Service</span></span>
<span class="line"><span>public class SmsService{</span></span>
<span class="line"><span>  @Autowired</span></span>
<span class="line"><span>  RedissonClient redisson;</span></span>
<span class="line"><span>  </span></span>
<span class="line"><span>  public void sendSms(SmsSendRecord smsSendRecord) {</span></span>
<span class="line"><span>  	//加分布式锁</span></span>
<span class="line"><span>		RLock lock = redisson.getLock(&quot;sendSms&quot; + smsSendRecord.getId());</span></span>
<span class="line"><span>    try {</span></span>
<span class="line"><span>        lock.lock();</span></span>
<span class="line"><span>        //短信发送逻辑</span></span>
<span class="line"><span>    } finally {</span></span>
<span class="line"><span>      	//解锁</span></span>
<span class="line"><span>        lock.unlock();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上，就是一段简单的，短信验证码发送的功能</p><p>以下是简单的验证码验证的逻辑</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span></span></span>
<span class="line"><span>	public Boolean verifySmsCode(LoginParam param) {</span></span>
<span class="line"><span>  	//从Redis中取出验证码</span></span>
<span class="line"><span>		String verificationCode = redisTemplate.opsForValue().get(param.getType() + param.getMobile());</span></span>
<span class="line"><span>    	if(verificationCode ==null){</span></span>
<span class="line"><span>      	return false;</span></span>
<span class="line"><span>      }</span></span>
<span class="line"><span>			if (param.getVerificationCode().equals(verificationCode)) {</span></span>
<span class="line"><span>      	redisTemplate.delete(param.getType() + param.getMobile());</span></span>
<span class="line"><span>      	return true;</span></span>
<span class="line"><span>			}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    	return false;</span></span>
<span class="line"><span>		}</span></span>
<span class="line"><span>	}</span></span></code></pre></div><h3 id="学习资料" tabindex="-1">学习资料 <a class="header-anchor" href="#学习资料" aria-label="Permalink to &quot;学习资料&quot;">​</a></h3><p><a href="./article-3223afdae30a2a.html#CJQP3">分布式锁有几种实现方式？</a></p><p><a href="./article-eee6a9ccdc239e.html">如何用SETNX实现分布式锁？</a></p><p><a href="./article-2dd3fab51a2bd8.html">什么是RedLock，他解决了什么问题？</a></p><p><a href="./article-fd477d6269e033.html">如何用Redisson实现分布式锁？</a></p><p><a href="./article-cb5c1420a5ed08.html">如何用Zookeeper实现分布式锁？</a></p>`,29)])])}const b=s(l,[["render",t]]);export{u as __pageData,b as default};
