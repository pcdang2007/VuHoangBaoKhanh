registerPage({
  label: "Plan",
  title: "My Reading Interests &amp; Plan",
  part: "Part 01 / Reading Plan",
  icon: "compass",
  layout: "plan",
  footer: "Thematic Reading–Writing Portfolio · Reading–Writing B1",
  content: `
    <div class="slide__columns slide__columns--plan">
      <section class="card card--theme">
        <header class="theme__header">
          <span class="theme__icon">${icon("brain")}</span>
          <p class="card__eyebrow">Theme 01</p>
          <img class="theme__photo" src="image/page_2a.png" width="86" height="49" alt="The Memory Man reading thumbnail">
        </header>
        <h3 class="card__title">Neurology (decision-making)</h3>
        <div class="theme__reason">
          <h4 class="card__eyebrow">Why it interests me</h4>
          <p>I am fascinated by how the human brain processes information, stores memories, and responds to rewards. Understanding how brain biology influences our daily habits and choices can help me study more effectively and make better decisions in everyday life.</p>
        </div>
        <footer class="card__footer"><span>Paired Reading 01</span><strong>The Memory Man (Graded Reader)</strong></footer>
      </section>
      <section class="card card--theme">
        <header class="theme__header">
          <span class="theme__icon">${icon("leaf")}</span>
          <p class="card__eyebrow">Theme 02</p>
          <img class="theme__photo" src="image/page_2b.png" width="86" height="49" alt="Shopper in a supermarket aisle">
        </header>
        <h3 class="card__title">Nutritional Science (food)</h3>
        <div class="theme__reason">
          <h4 class="card__eyebrow">Why it interests me</h4>
          <p>Food is an essential part of daily health, yet modern diets are full of heavily processed products. I want to learn more about how specific ingredients like sugar and fat affect both physical health and brain function so I can make smarter eating choices.</p>
        </div>
        <footer class="card__footer"><span>Paired Reading 02</span><strong>How do ultra-processed foods hook our brain?</strong></footer>
      </section>
    </div>`,
});
