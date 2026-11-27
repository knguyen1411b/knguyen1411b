const BASE_URL = "https://zenquotes.io/api/random";

const getDateInUtc7 = () => {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());
};

const getQuote = async () => {
  try {
    const response = await fetch(BASE_URL, {
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    return {
      quote: data[0]?.q ?? "Build simple solutions first.",
      author: data[0]?.a ?? "Khánh Nguyên",
    };
  } catch (err) {
    console.error(err instanceof Error ? err.message : "Unknown error");

    return {
      quote: "Build simple solutions first. Scale only when necessary.",
      author: "Khánh Nguyên",
    };
  }
};

const generate = async () => {
  const [{ quote, author }, template] = await Promise.all([
    getQuote(),
    Bun.file("src/template.md").text(),
  ]);

  const updatedAt = getDateInUtc7();
  const readmeContent = template
    .replaceAll("{{DATE}}", updatedAt)
    .replaceAll("{{QUOTE}}", quote)
    .replaceAll("{{AUTHOR}}", author);

  await Bun.write("README.md", readmeContent);

  console.log("README.md has been updated successfully.");
};

await generate();
