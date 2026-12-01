import{_ as s,o as a,c as p,a7 as i}from"./chunks/framework.CawFhvtN.js";const b=JSON.parse('{"title":"有一个包含N个整数的数组，请编写一个算法，找到其中的两个元素，使它们之差最小。时间复杂度必须为O(n)。","description":"","frontmatter":{"title":"有一个包含N个整数的数组，请编写一个算法，找到其中的两个元素，使它们之差最小。时间复杂度必须为O(n)。","tags":["编程题"]},"headers":[],"relativePath":"posts/article-8ab8ecb828b47d.md","filePath":"posts/article-8ab8ecb828b47d.md"}'),l={name:"posts/article-8ab8ecb828b47d.md"};function e(t,n,c,r,o,u){return a(),p("div",null,[...n[0]||(n[0]=[i(`<h1 id="有一个包含n个整数的数组-请编写一个算法-找到其中的两个元素-使它们之差最小。时间复杂度必须为o-n-。" tabindex="-1">有一个包含N个整数的数组，请编写一个算法，找到其中的两个元素，使它们之差最小。时间复杂度必须为O(n)。 <a class="header-anchor" href="#有一个包含n个整数的数组-请编写一个算法-找到其中的两个元素-使它们之差最小。时间复杂度必须为o-n-。" aria-label="Permalink to &quot;有一个包含N个整数的数组，请编写一个算法，找到其中的两个元素，使它们之差最小。时间复杂度必须为O(n)。&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>这个问题，最简单的思路是把数组排序，然后直接把最小的两个值加到一起返回就行了，但是，常见排序算法中，时间复杂度基本都是O(nlogn)，想要实现O(n)就需要考虑桶排序。</p><p>可以使用桶排序来实现时间复杂度为O(n)的算法。</p><ol><li>先扫描一遍数组，找到数组中的最大值和最小值。</li><li>根据最大值和最小值计算桶的个数和桶的宽度，桶的个数为(maxValue - minValue + 1)，桶的宽度为1。</li><li>将每个元素放到对应的桶中。</li><li>从第一个桶开始，计算该桶内的最大值和下一个非空桶的最小值之差，记录最小值。</li><li>返回最小值即为所求。</li></ol><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import java.util.Arrays;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class MinDiff {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        int[] arr = {3, 1, 4, 5, 9, 2, 6, 8, 7};</span></span>
<span class="line"><span>        int minDiff = findMinDiff(arr);</span></span>
<span class="line"><span>        System.out.println(&quot;最小差为：&quot; + minDiff);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static int findMinDiff(int[] arr) {</span></span>
<span class="line"><span>        int n = arr.length;</span></span>
<span class="line"><span>        if (n &lt; 2) {</span></span>
<span class="line"><span>            return -1;</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 找到最大值和最小值</span></span>
<span class="line"><span>        int minVal = Integer.MAX_VALUE, maxVal = Integer.MIN_VALUE;</span></span>
<span class="line"><span>        for (int i = 0; i &lt; n; i++) {</span></span>
<span class="line"><span>            if (arr[i] &lt; minVal) {</span></span>
<span class="line"><span>                minVal = arr[i];</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>            if (arr[i] &gt; maxVal) {</span></span>
<span class="line"><span>                maxVal = arr[i];</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 计算桶的个数和宽度</span></span>
<span class="line"><span>        int bucketWidth = 1;</span></span>
<span class="line"><span>        int bucketCount = maxVal - minVal + 1;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 初始化桶</span></span>
<span class="line"><span>        int[][] buckets = new int[bucketCount][n];</span></span>
<span class="line"><span>        int[] bucketSizes = new int[bucketCount];</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 将元素放到对应的桶中</span></span>
<span class="line"><span>        for (int i = 0; i &lt; n; i++) {</span></span>
<span class="line"><span>            int index = (arr[i] - minVal) / bucketWidth;</span></span>
<span class="line"><span>            buckets[index][bucketSizes[index]++] = arr[i];</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 对每个桶进行排序</span></span>
<span class="line"><span>        for (int i = 0; i &lt; bucketCount; i++) {</span></span>
<span class="line"><span>            if (bucketSizes[i] &gt; 0) {</span></span>
<span class="line"><span>                Arrays.sort(buckets[i], 0, bucketSizes[i]);</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 计算相邻桶的最小差值</span></span>
<span class="line"><span>        int minDiff = Integer.MAX_VALUE;</span></span>
<span class="line"><span>        int prevMax = buckets[0][0];</span></span>
<span class="line"><span>        for (int i = 1; i &lt; bucketCount; i++) {</span></span>
<span class="line"><span>            if (bucketSizes[i] == 0) {</span></span>
<span class="line"><span>                continue;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>            int currMin = buckets[i][0];</span></span>
<span class="line"><span>            int diff = currMin - prevMax;</span></span>
<span class="line"><span>            if (diff &lt; minDiff) {</span></span>
<span class="line"><span>                minDiff = diff;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>            prevMax = buckets[i][bucketSizes[i] - 1];</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        return minDiff;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这个算法的时间复杂度为O(n)，空间复杂度为O(maxValue - minValue + 1)。</p>`,7)])])}const d=s(l,[["render",e]]);export{b as __pageData,d as default};
