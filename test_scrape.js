const apiKey = "ctxt_secret_b164f474ce8d453184e281a84c5a2252";

async function testScrape() {
  console.log("Testing Context.dev scrape endpoints...");
  
  // Try POST scrape
  try {
    const res = await fetch("https://api.context.dev/v1/web/scrape/markdown", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        url: "https://example.com"
      })
    });
    console.log(`POST markdown status: ${res.status}`);
    const data = await res.text();
    console.log(`POST response snippet: ${data.substring(0, 300)}`);
  } catch (e) {
    console.error("POST markdown error:", e.message);
  }

  // Try GET scrape
  try {
    const res = await fetch("https://api.context.dev/v1/web/scrape/markdown?url=https://example.com", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${apiKey}`
      }
    });
    console.log(`GET markdown status: ${res.status}`);
    const data = await res.text();
    console.log(`GET response snippet: ${data.substring(0, 300)}`);
  } catch (e) {
    console.error("GET markdown error:", e.message);
  }

  // Try GET brand lookup
  try {
    const res = await fetch("https://api.context.dev/v1/brand?domain=apple.com", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${apiKey}`
      }
    });
    console.log(`GET brand status: ${res.status}`);
    const data = await res.text();
    console.log(`GET brand snippet: ${data.substring(0, 300)}`);
  } catch (e) {
    console.error("GET brand error:", e.message);
  }
}

testScrape();
