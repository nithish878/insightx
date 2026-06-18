const apiKey = "ctxt_secret_b164f474ce8d453184e281a84c5a2252";

async function testSearch() {
  console.log("Testing Context.dev search endpoint...");
  
  // Try /v1/web/search first
  const endpoints = [
    "https://api.context.dev/v1/web/search",
    "https://api.context.dev/web/search"
  ];
  
  for (const url of endpoints) {
    try {
      console.log(`Trying URL: ${url}`);
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          query: "How many AirPods were sold this year?"
        })
      });
      
      console.log(`Status: ${res.status} ${res.statusText}`);
      const text = await res.text();
      console.log(`Response snippet (first 1000 chars):`);
      console.log(text.substring(0, 1000));
      if (res.ok) {
        console.log("SUCCESS on url:", url);
        return;
      }
    } catch (e) {
      console.error(`Error with ${url}:`, e.message);
    }
  }
}

testSearch();
