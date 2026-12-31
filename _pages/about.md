---
permalink: /
title: ""
excerpt: ""
author_profile: true
redirect_from: 
  - /about/
  - /about.html
---

{% if site.google_scholar_stats_use_cdn %}
{% assign gsDataBaseUrl = "https://cdn.jsdelivr.net/gh/" | append: site.repository | append: "@" %}
{% else %}
{% assign gsDataBaseUrl = "https://raw.githubusercontent.com/" | append: site.repository | append: "/" %}
{% endif %}
{% assign url = gsDataBaseUrl | append: "google-scholar-stats/gs_data_shieldsio.json" %}

<span class='anchor' id='about-me'></span>

欢迎来到我的主页！我是**张雨昕**，自 2026 年 9 月起在**华中科技大学**攻读智能科学与技术博士学位，导师为[沈卫明教授](https://scholar.google.com.hk/citations?user=FuSHsx4AAAAJ&hl=en&oi=sra)。

我主要研究**工业视觉检测**，尤其关注**多模态视觉语言模型**和**异常分割**。未来，我想进一步探索如何将**具身智能**应用于工业视觉检测。如果您对我的研究方向或相关项目感兴趣，欢迎随时[与我联系](mailto:{{ site.author.email }})！

Welcome to my homepage! I’m **Yuxin Zhang**, a Ph.D. student in Intelligent Science and Technology at Huazhong University of Science and Technology (HUST), advised by [Prof. Weiming Shen](https://scholar.google.com.hk/citations?user=FuSHsx4AAAAJ&hl=en&oi=sra). I received my bachelor's degree from HUST in 2024.

My research focuses on **industrial visual inspection**, particularly **multimodal vision-language models** and **anomaly segmentation**. I’m also interested in exploring how **embodied intelligence** can advance industrial visual inspection. If you’d like to discuss my research or any of my projects, feel free to [get in touch](mailto:{{ site.author.email }})!

# 🔥 News

- **2026.12** · Our review of [agentic visual inspection in manufacturing](https://doi.org/10.2738/ENGIM.2026.0007) has been accepted by *ENGINEERING Intelligent Manufacturing*.
- **2026.12** · Our paper on [cross-source medical anomaly detection](https://doi.org/10.1016/j.patcog.2026.113985) has been accepted by *Pattern Recognition*.
- **2026.11** · Our paper on a [benchmark for anomaly detection across viewpoints and lighting conditions](https://doi.org/10.1016/j.patcog.2026.113666) has been accepted by *Pattern Recognition*.
- **2026.08** · Our paper on [joint appearance and geometry reconstruction](https://doi.org/10.1109/CASE69030.2026.11704259) has been accepted by *IEEE CASE 2026*.
- **2025.10** · Our paper on [learning from noisy anomaly detection data](https://doi.org/10.1109/SMC58881.2025.11343582) has been accepted by *IEEE SMC 2025*.

# 📝 Publications

<h2 style="color: #2c4a88;">Peer-Reviewed Publications</h2>
<ol reversed>
  <li>
    <a href="https://doi.org/10.2738/ENGIM.2026.0007">Beyond Industrial Anomaly Detection: Agentic Manufacturing Visual Inspection</a><br>
    Yunkang Cao, <strong style="color:#b02418;">Yuxin Zhang</strong>, Chao Huang, Xiaohao Xu, Xiaonan Huang, Guansong Pang, Hui Zhang, Yaonan Wang<br>
    <i>ENGINEERING Intelligent Manufacturing, 2026.</i>
  </li>
  <li>
    <a href="https://doi.org/10.1016/j.patcog.2026.113985">Cross-Source Medical Anomaly Detection via Prompt-Guided Diffusion Representations</a><br>
    Yunkang Cao, Haiming Yao, Yu Cai, <strong style="color:#b02418;">Yuxin Zhang</strong>, Hao Chen, Hui Zhang, Weiming Shen*<br>
    <i>Pattern Recognition, 2026.</i>
  </li>
  <li>
    <a href="https://doi.org/10.1016/j.patcog.2026.113666">Visual Anomaly Detection under Complex View-Illumination Interplay: A Large-Scale Benchmark</a> <a href="https://arxiv.org/abs/2505.10996">[arXiv]</a> <a href="https://github.com/hustCYQ/M2AD">[Code]</a><br>
    Yunkang Cao, Yuqi Cheng, <strong style="color:#b02418;">Yuxin Zhang</strong>, Xiaohao Xu, Yiheng Zhang, Yihan Sun, Yuxiang Tan, Xiaonan Huang, Chao Huang, Weiming Shen*<br>
    <i>Pattern Recognition, 2026.</i>
  </li>
  <li>
    <a href="https://doi.org/10.1109/CASE69030.2026.11704259">Synergistic Appearance–Geometry Reconstruction for Multi-Illumination Anomaly Detection</a><br>
    <strong style="color:#b02418;">Yuxin Zhang</strong>, Yuqi Cheng, Yuhan Zhang, Yunkang Cao, Weiming Shen*<br>
    <i>IEEE International Conference on Automation Science and Engineering (CASE), 2026.</i>
  </li>
  <li>
    <a href="https://doi.org/10.1109/SMC58881.2025.11343582">Leveraging Learning Bias for Noisy Anomaly Detection</a> <a href="https://github.com/hustzhangyuxin/LLBNAD">[Code]</a><br>
    <strong style="color:#b02418;">Yuxin Zhang</strong>, Yunkang Cao, Yuqi Cheng, Yihan Sun, Weiming Shen*<br>
    <i>IEEE International Conference on Systems, Man, and Cybernetics (SMC), 2025.</i>
  </li>
  <li>
    Multi-View Reconstruction with Global Context for 3D Anomaly Detection<br>
    Yihan Sun, Yuqi Cheng, Yunkang Cao, <strong style="color:#b02418;">Yuxin Zhang</strong>, Weiming Shen*<br>
    <i>IEEE International Conference on Systems, Man, and Cybernetics (SMC), 2025.</i>
  </li>
</ol>

<h2 style="color: #2c4a88;">Manuscripts under Review</h2>
<ol>
  <li>
    NorPAS: Learning the Normality Criterion for Promptable Anomaly Segmentation<br>
    <strong style="color:#b02418;">Yuxin Zhang</strong>, Y. Cao*, J. Liu, Z. Xu, C. Huang, L. Gao, W. Shen<br>
    <i>IEEE Transactions on Image Processing (under review).</i>
  </li>
</ol>

\* Corresponding author.

# 💻 Projects 

<div class='paper-box'><div class='paper-box-image'><div><div class="badge">Work</div><img src='images/ArmChair-v1.bip.6.png' alt="sym" width="100%"></div></div>
<div class='paper-box-text' markdown="1">
Multi-illumination and Multi-view Anomaly Detection Platform

[**Introduction**] <strong><span class='show_paper_citations' data='DhtAFkwAAAAJ:ALROH1vI_8AC'></span></strong>
- An anomaly detection device equipped with multiple light sources (4 bar lights and 1 ring light), a motorized turntable, and a high-resolution industrial camera. It enables the acquisition of multi-illumination and multi-view images as well as real-time anomaly detection.

[**Challenge**] <strong><span class='show_paper_citations' data='DhtAFkwAAAAJ:ALROH1vI_8AC'></span></strong>
- Complex shape; online inspection.

</div>
</div>


# 🥇 Honors and Awards

- **2026.11** · **National First Prize**, China College Students Mechanical Engineering Innovation and Creativity Competition
- **2026.11** · **National Second Prize**, China Post-Graduate Mathematical Contest in Modeling
- **2026.10** · **National Second Prize**, CSIG Challenge in Image and Graphics Technology
- **2026.08** · **Silver Medal**, International Exhibition of Inventions
- **2026.01** · **Outstanding Student Leader**, Huazhong University of Science and Technology
- **2025.12** · **First Prize Scholarship**
- **2024.12** · **First Prize Scholarship**
- **2023.01** · **Merit Student**, Huazhong University of Science and Technology

# 🎓📚 Academic Service

- **Journal Reviewer** for *Pattern Recognition* and *Image and Vision Computing*
- **Conference Reviewer** for IEEE SMC

# 📖 Education

**Huazhong University of Science and Technology**

- **Sep 2026 – Present** · Ph.D. student in Intelligent Science and Technology, advised by [Prof. Weiming Shen](https://scholar.google.com.hk/citations?user=FuSHsx4AAAAJ&hl=en&oi=sra)
- **Master’s studies** · Mechanical Engineering, State Key Laboratory of Digital Manufacturing Equipment and Technology, advised by [Prof. Weiming Shen](https://scholar.google.com.hk/citations?user=FuSHsx4AAAAJ&hl=en&oi=sra)
- **Sep 2020 – Jun 2024** · B.S. in Industrial Engineering
