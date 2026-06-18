const apiKey = "ctxt_secret_b164f474ce8d453184e281a84c5a2252";

async function testSearchMarkdown() {
  const options = [
    { query: "How many AirPods were sold this year?", markdown: true },
    { query: "How many AirPods were sold this year?", scrape: true },
    { query: "How many AirPods were sold this year?", includeMarkdown: true }
  ];

  for (let i = 0; i < options.length; i++) {
    console.log(`Testing payload option ${i+1}...`);
    try {
      const res = await fetch("https://api.context.dev/v1/web/search", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(options[i])
      });
      console.log(`Status: ${res.status}`);
      const data = await res.json();
      if (res.ok) {
        const hasMarkdown = data.results && data.results[0] && data.results[0].markdown && data.results[0].markdown.markdown !== null;
        console.log(`Payload option ${i+1} response has markdown: ${hasMarkdown}`);
        if (hasMarkdown) {
          console.log(`Markdown snippet: ${data.results[0].markdown.markdown.substring(0, 100)}`);
        } else {
          console.log(`Result markdown object:`, JSON.stringify(data.results[0].markdown));
        }
      } else {
        console.log(`Error:`, JSON.stringify(data));
      }
    } catch (e) {
      console.error("Error:", e.message);
    }
  }
}

testSearchMarkdown();
