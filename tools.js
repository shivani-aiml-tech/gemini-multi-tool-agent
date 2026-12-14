function sum({ num1, num2 }) {
  return num1 + num2;
}

function prime({ num }) {
  if (num <= 1) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
}

async function getCryptoPrice({ coin }) {
  try {
    const cleanCoin = String(coin).trim().toLowerCase();
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${encodeURIComponent(cleanCoin)}`
    );
    if (!response.ok) {
      return { error: `CoinGecko request failed with status ${response.status}` };
    }
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      return { error: `No price data found for "${cleanCoin}".` };
    }
    return {
      id: data[0].id,
      symbol: data[0].symbol,
      current_price_usd: data[0].current_price,
      price_change_24h_percentage: data[0].price_change_percentage_24h
    };
  } catch (err) {
    return { error: `Failed to fetch crypto price: ${err.message}` };
  }
}

/* --- COMMENTED OUT FOR NOW (UNCOMMENT WHEN READY) ---
async function getWeather({ city }) {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey || apiKey.startsWith('your_')) {
      return { error: 'OPENWEATHER_API_KEY is missing in .env' };
    }
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
    );
    const data = await response.json();
    if (!response.ok) {
      return { error: data.message || `Weather API failed with status ${response.status}` };
    }
    return {
      city: data.name,
      country: data.sys?.country,
      temperature_c: data.main?.temp,
      feels_like_c: data.main?.feels_like,
      humidity_percent: data.main?.humidity,
      condition: data.weather?.[0]?.description
    };
  } catch (err) {
    return { error: `Failed to fetch weather: ${err.message}` };
  }
}

async function getNews() {
  try {
    const apiKey = process.env.NEWS_API_KEY;
    if (!apiKey || apiKey.startsWith('your_')) {
      return { error: 'NEWS_API_KEY is missing in .env' };
    }
    const response = await fetch(
      `https://newsapi.org/v2/top-headlines?country=us&pageSize=5&apiKey=${apiKey}`
    );
    const data = await response.json();
    if (!response.ok) {
      return { error: data.message || `News API failed with status ${response.status}` };
    }
    return (data.articles || []).map((article) => ({
      title: article.title,
      source: article.source?.name,
      publishedAt: article.publishedAt
    }));
  } catch (err) {
    return { error: `Failed to fetch news: ${err.message}` };
  }
}
*/

const sumDeclaration = {
  name: 'sum',
  description: 'Get the sum (addition) of two numbers. Only use for addition, never for multiplication, subtraction, or division.',
  parameters: {
    type: 'OBJECT',
    properties: {
      num1: { type: 'NUMBER', description: 'The first number to be added.' },
      num2: { type: 'NUMBER', description: 'The second number to be added.' }
    },
    required: ['num1', 'num2']
  }
};

const primeDeclaration = {
  name: 'prime',
  description: 'Check if a number is prime.',
  parameters: {
    type: 'OBJECT',
    properties: {
      num: { type: 'NUMBER', description: 'The number to be checked if it is prime or not, e.g. 17.' }
    },
    required: ['num']
  }
};

const CryptoDeclaration = {
  name: 'getCryptoPrice',
  description: 'Get the current price of a cryptocurrency in USD.',
  parameters: {
    type: 'OBJECT',
    properties: {
      coin: {
        type: 'STRING',
        description: 'CoinGecko coin ID in lowercase, e.g. bitcoin, ethereum, dogecoin, solana.'
      }
    },
    required: ['coin']
  }
};

/* --- COMMENTED OUT DECLARATIONS ---
const WeatherDeclaration = {
  name: 'getWeather',
  description: 'Get the current weather of any city.',
  parameters: {
    type: 'OBJECT',
    properties: {
      city: {
        type: 'STRING',
        description: 'City name, e.g. Ghaziabad, Delhi, London, Tokyo.'
      }
    },
    required: ['city']
  }
};

const NewsDeclaration = {
  name: 'getNews',
  description: 'Get the latest top news headlines.',
  parameters: {
    type: 'OBJECT',
    properties: {},
    required: []
  }
};
*/

export const toolDeclarations = [
  sumDeclaration,
  primeDeclaration,
  CryptoDeclaration
  // WeatherDeclaration,
  // NewsDeclaration
];

export const availableTools = {
  sum,
  prime,
  getCryptoPrice
  // getWeather,
  // getNews
};