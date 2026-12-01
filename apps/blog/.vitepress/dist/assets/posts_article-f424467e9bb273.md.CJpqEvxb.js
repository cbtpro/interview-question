import{_ as s,o as a,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const g=JSON.parse('{"title":"MySQL中like的模糊查询如何优化","description":"","frontmatter":{"title":"MySQL中like的模糊查询如何优化","tags":["MySQL"]},"headers":[],"relativePath":"posts/article-f424467e9bb273.md","filePath":"posts/article-f424467e9bb273.md"}'),l={name:"posts/article-f424467e9bb273.md"};function t(i,n,c,d,o,r){return a(),p("div",null,[...n[0]||(n[0]=[e(`<h1 id="mysql中like的模糊查询如何优化" tabindex="-1">MySQL中like的模糊查询如何优化 <a class="header-anchor" href="#mysql中like的模糊查询如何优化" aria-label="Permalink to &quot;MySQL中like的模糊查询如何优化&quot;">​</a></h1><h2 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h2><p>在MySQL中，使用like进行模糊查询，在一定情况下是无法使用索引的。如下所示：</p><ul><li>当like值前后都有匹配符时<code>%abc%</code>，无法使用索引</li></ul><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>EXPLAIN SELECT * FROM \`test\` WHERE \`name\` LIKE &#39;%abc%&#39; ;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>+----+-------------+-------+------------+------+---------------+--------+---------+--------+-------+----------+-------------+</span></span>
<span class="line"><span>| id | select_type | table | partitions | type | possible_keys | key    | key_len | ref    | rows  | filtered | Extra       |</span></span>
<span class="line"><span>+----+-------------+-------+------------+------+---------------+--------+---------+--------+-------+----------+-------------+</span></span>
<span class="line"><span>| 1  | SIMPLE      | test  | &lt;null&gt;     | ALL  | &lt;null&gt;        | &lt;null&gt; | &lt;null&gt;  | &lt;null&gt; | 19820 | 11.11    | Using where |</span></span>
<span class="line"><span>+----+-------------+-------+------------+------+---------------+--------+---------+--------+-------+----------+-------------+</span></span></code></pre></div><ul><li>当like值前有匹配符时<code>%abc</code>，无法使用索引</li></ul><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>EXPLAIN SELECT * FROM \`test\` WHERE \`name\` LIKE &#39;%abc&#39; ;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>+----+-------------+-------+------------+------+---------------+--------+---------+--------+-------+----------+-------------+</span></span>
<span class="line"><span>| id | select_type | table | partitions | type | possible_keys | key    | key_len | ref    | rows  | filtered | Extra       |</span></span>
<span class="line"><span>+----+-------------+-------+------------+------+---------------+--------+---------+--------+-------+----------+-------------+</span></span>
<span class="line"><span>| 1  | SIMPLE      | test  | &lt;null&gt;     | ALL  | &lt;null&gt;        | &lt;null&gt; | &lt;null&gt;  | &lt;null&gt; | 19820 | 11.11    | Using where |</span></span>
<span class="line"><span>+----+-------------+-------+------------+------+---------------+--------+---------+--------+-------+----------+-------------+</span></span></code></pre></div><ul><li>当like值后有匹配符时&#39;abc%&#39;，可以使用索引</li></ul><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>EXPLAIN SELECT * FROM \`test\` WHERE \`name\` LIKE &#39;abc%&#39; ;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>+----+-------------+-------+------------+-------+---------------+----------+---------+--------+------+----------+-----------------------+</span></span>
<span class="line"><span>| id | select_type | table | partitions | type  | possible_keys | key      | key_len | ref    | rows | filtered | Extra                 |</span></span>
<span class="line"><span>+----+-------------+-------+------------+-------+---------------+----------+---------+--------+------+----------+-----------------------+</span></span>
<span class="line"><span>| 1  | SIMPLE      | test  | &lt;null&gt;     | range | idx_name      | idx_name | 153     | &lt;null&gt; | 200  | 100.0    | Using index condition |</span></span>
<span class="line"><span>+----+-------------+-------+------------+-------+---------------+----------+---------+--------+------+----------+-----------------------+</span></span></code></pre></div><p>那么，<code>like %abc</code>真的无法优化了吗？</p><p>我们之所以会使用<code>%abc</code>来查询说明表中的name可能包含以abc结尾的字符串，如果以<code>abc%</code>说明有以abc开头的字符串。</p><p>假设我们要向表中的name写入123abc，我们可以将这一列反转过来，即cba321插入到一个冗余列v_name中，并为这一列建立索引：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>ALTER TABLE \`test\` ADD COLUMN \`v_name\` VARCHAR(50) NOT NULL DEFAULT &#39;&#39;; //为test表新增v_name列</span></span>
<span class="line"><span>ALTER TABLE \`test\` ADD INDEX \`idx_v_name\`(\`v_name\`); //为v_name列添加索引</span></span>
<span class="line"><span>INSERT INTO \`test\`(\`id\`,\`name\`,\`v_name\`)VALUES(1,&#39;123abc&#39;,&#39;cba321&#39;); //这里不但要写name，也要写v_name</span></span></code></pre></div><p>接下来在查询的时候，我们就可以使用v_name列进行模糊查询了</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>SELECT * FROM \`test\` WHERE \`v_name\` LIKE &#39;cba%&#39;; //相当于反向查询匹配出了name=123abc的行</span></span></code></pre></div><p>当然这样看起来有点麻烦，表中如果已经有了很多数据，还需要利用update语句反转name到v_name中，如果数据量大了（几百万或上千万条记录）更新一下v_name耗时也比较长，同时也会增大表空间。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>UPDATE \`test\` SET \`v_name\` = REVERSE(\`name\`);</span></span></code></pre></div><p>幸运的是在MySQL5.7.6之后，新增了虚拟列功能（如果不是&gt;=5.7.6，只能用上面的土方法）。为一个列建立一个虚拟列，并为虚拟列建立索引，在查询时where中like条件改为虚拟列，就可以使用索引了。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>ALTER TABLE \`test\` ADD COLUMN \`v_name\` VARCHAR(50) GENERATED ALWAYS AS (REVERSE(\`name\`)) VIRTUAL; //创建虚拟列</span></span>
<span class="line"><span>ALTER TABLE \`test\` ADD INDEX \`idx_name_virt\`(\`v_name\`); //为虚拟列v_name列添加索引</span></span></code></pre></div><p>我们再进行查询，就会走索引了</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>EXPLAIN SELECT * FROM \`test\` WHERE \`v_name\` LIKE &#39;cba%&#39;;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>+----+-------------+-------+------------+-------+---------------+---------------+---------+--------+------+----------+-------------+</span></span>
<span class="line"><span>| id | select_type | table | partitions | type  | possible_keys | key           | key_len | ref    | rows | filtered | Extra       |</span></span>
<span class="line"><span>+----+-------------+-------+------------+-------+---------------+---------------+---------+--------+------+----------+-------------+</span></span>
<span class="line"><span>| 1  | SIMPLE      | test  | &lt;null&gt;     | range | idx_name_virt | idx_name_virt | 153     | &lt;null&gt; | 200  | 100.0    | Using where |</span></span>
<span class="line"><span>+----+-------------+-------+------------+-------+---------------+---------------+---------+--------+------+----------+-------------+</span></span></code></pre></div><p>当然如果你要查询<code>like &#39;abc%&#39;</code>和<code>like &#39;%abc&#39;</code>，你只需要使用一个union</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>EXPLAIN SELECT * FROM \`test\` WHERE \`v_name\` LIKE &#39;cba%&#39; //第一部分查询的是虚拟列</span></span>
<span class="line"><span>UNION SELECT * FROM \`test\` WHERE \`name\` LIKE &#39;abc%&#39;; //第二部分查询的是原name列</span></span>
<span class="line"><span></span></span>
<span class="line"><span>+--------+--------------+------------+------------+-------+---------------+---------------+---------+--------+--------+----------+-----------------------+</span></span>
<span class="line"><span>| id     | select_type  | table      | partitions | type  | possible_keys | key           | key_len | ref    | rows   | filtered | Extra                 |</span></span>
<span class="line"><span>+--------+--------------+------------+------------+-------+---------------+---------------+---------+--------+--------+----------+-----------------------+</span></span>
<span class="line"><span>| 1      | PRIMARY      | test       | &lt;null&gt;     | range | idx_name_virt | idx_name_virt | 153     | &lt;null&gt; | 200    | 100.0    | Using where           |</span></span>
<span class="line"><span>| 2      | UNION        | test       | &lt;null&gt;     | range | idx_name      | idx_name      | 153     | &lt;null&gt; | 200    | 100.0    | Using index condition |</span></span>
<span class="line"><span>| &lt;null&gt; | UNION RESULT | &lt;union1,2&gt; | &lt;null&gt;     | ALL   | &lt;null&gt;        | &lt;null&gt;        | &lt;null&gt;  | &lt;null&gt; | &lt;null&gt; | &lt;null&gt;   | Using temporary       |</span></span>
<span class="line"><span>+--------+--------------+------------+------------+-------+---------------+---------------+---------+--------+--------+----------+-----------------------+</span></span></code></pre></div><p>可以看到，除了union result合并俩个语句，另外俩个查询都已经走索引了。如果你只想需要查询name，甚至可以使用覆盖索引进一步提升性能</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>EXPLAIN SELECT REVERSE(\`v_name\`) \`test\` WHERE \`v_name\` LIKE &#39;cba%&#39; //第一部分查询的是虚拟列,注意把v_name反转过来就拿到name的值了</span></span>
<span class="line"><span>UNION SELECT \`name\` FROM \`test\` WHERE \`name\` LIKE &#39;abc%&#39;; //第二部分查询的是原name列</span></span>
<span class="line"><span></span></span>
<span class="line"><span>+--------+--------------+------------+------------+-------+---------------+---------------+---------+--------+--------+----------+--------------------------+</span></span>
<span class="line"><span>| id     | select_type  | table      | partitions | type  | possible_keys | key           | key_len | ref    | rows   | filtered | Extra                    |</span></span>
<span class="line"><span>+--------+--------------+------------+------------+-------+---------------+---------------+---------+--------+--------+----------+--------------------------+</span></span>
<span class="line"><span>| 1      | PRIMARY      | test       | &lt;null&gt;     | range | idx_name_virt | idx_name_virt | 153     | &lt;null&gt; | 200    | 100.0    | Using where; Using index |</span></span>
<span class="line"><span>| 2      | UNION        | test       | &lt;null&gt;     | range | idx_name      | idx_name      | 153     | &lt;null&gt; | 200    | 100.0    | Using where; Using index |</span></span>
<span class="line"><span>| &lt;null&gt; | UNION RESULT | &lt;union1,2&gt; | &lt;null&gt;     | ALL   | &lt;null&gt;        | &lt;null&gt;        | &lt;null&gt;  | &lt;null&gt; | &lt;null&gt; | &lt;null&gt;   | Using temporary          |</span></span>
<span class="line"><span>+--------+--------------+------------+------------+-------+---------------+---------------+---------+--------+--------+----------+--------------------------+</span></span></code></pre></div><p>虚拟列可以指定为VIRTUAL或STORED，VIRTUAL不会将虚拟列存储到磁盘中，在使用时MySQL会现计算虚拟列的值，STORED会存储到磁盘中，相当于我们手动创建的冗余列。所以：如果你的磁盘足够大，可以使用STORED方式，这样在查询时速度会更快一些。</p><p>如果你的数据量级较大，不使用反向查询的方式耗时会非常高。你可以使用如下sql测试虚拟列的效果：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>//建表</span></span>
<span class="line"><span>CREATE TABLE test (</span></span>
<span class="line"><span>  id INT AUTO_INCREMENT PRIMARY KEY,</span></span>
<span class="line"><span>  name VARCHAR(50),</span></span>
<span class="line"><span>  INDEX idx_name (name)</span></span>
<span class="line"><span>) CHARACTER SET utf8;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//创建一个存储过程，向test表中写入2000000条数据，200条数据中abc字符前包含一些随机字符（用于测试like &#39;%abc&#39;的情况），200条数据中abc字符后包含一些随机字符（用于测试like &#39;abc%&#39;的情况），其余行不包含abc字符</span></span>
<span class="line"><span>DELIMITER //</span></span>
<span class="line"><span></span></span>
<span class="line"><span>CREATE PROCEDURE InsertTestData()</span></span>
<span class="line"><span>BEGIN</span></span>
<span class="line"><span>  DECLARE i INT DEFAULT 1;</span></span>
<span class="line"><span>  </span></span>
<span class="line"><span>  WHILE i &lt;= 2000000 DO</span></span>
<span class="line"><span>    IF i &lt;= 200 THEN</span></span>
<span class="line"><span>      SET @randomPrefix1 = CONCAT(CHAR(FLOOR(RAND() * 26) + 65), CHAR(FLOOR(RAND() * 26) + 97), CHAR(FLOOR(RAND() * 26) + 48));</span></span>
<span class="line"><span>      SET @randomString1 = CONCAT(CHAR(FLOOR(RAND() * 26) + 65), CHAR(FLOOR(RAND() * 26) + 97), CHAR(FLOOR(RAND() * 26) + 48));</span></span>
<span class="line"><span>      SET @randomName1 = CONCAT(@randomPrefix1, @randomString1, &#39;abc&#39;);</span></span>
<span class="line"><span>      INSERT INTO test (name) VALUES (@randomName1);</span></span>
<span class="line"><span>    ELSEIF i &lt;= 400 THEN</span></span>
<span class="line"><span>      SET @randomString2 = CONCAT(CHAR(FLOOR(RAND() * 26) + 65), CHAR(FLOOR(RAND() * 26) + 97), CHAR(FLOOR(RAND() * 26) + 48));</span></span>
<span class="line"><span>      SET @randomName2 = CONCAT(&#39;abc&#39;, @randomString2);</span></span>
<span class="line"><span>      INSERT INTO test (name) VALUES (@randomName2);</span></span>
<span class="line"><span>    ELSE</span></span>
<span class="line"><span>      SET @randomName3 = CONCAT(CHAR(FLOOR(RAND() * 26) + 65), CHAR(FLOOR(RAND() * 26) + 97), CHAR(FLOOR(RAND() * 26) + 48));</span></span>
<span class="line"><span>      INSERT INTO test (name) VALUES (@randomName3);</span></span>
<span class="line"><span>    END IF;</span></span>
<span class="line"><span>    </span></span>
<span class="line"><span>    SET i = i + 1;</span></span>
<span class="line"><span>  END WHILE;</span></span>
<span class="line"><span>END //</span></span>
<span class="line"><span></span></span>
<span class="line"><span>DELIMITER ;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//调用存储过程，这里执行的会很慢</span></span>
<span class="line"><span>call InsertTestData();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//建立虚拟列</span></span>
<span class="line"><span>alter table test add column \`v_name\` varchar(50) generated always as (reverse(name));</span></span>
<span class="line"><span>//为虚拟列创建索引</span></span>
<span class="line"><span>alter table test add index \`idx_name_virt\`(v_name);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//使用虚拟列模糊查询</span></span>
<span class="line"><span>select * from test where v_name like &#39;cba%&#39;</span></span>
<span class="line"><span>union</span></span>
<span class="line"><span>select * from test where name like &#39;abc%&#39;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//不使用虚拟列模糊查询</span></span>
<span class="line"><span>select * from test where name like &#39;abc%&#39;</span></span>
<span class="line"><span>union</span></span>
<span class="line"><span>select * from test where name like &#39;%abc&#39;</span></span></code></pre></div>`,28)])])}const m=s(l,[["render",t]]);export{g as __pageData,m as default};
