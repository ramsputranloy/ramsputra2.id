const conditions = new Map([
  [0,'Clear sky'],[1,'Mostly clear'],[2,'Partly cloudy'],[3,'Overcast'],
  [45,'Fog'],[48,'Rime fog'],[51,'Light drizzle'],[53,'Drizzle'],[55,'Heavy drizzle'],
  [56,'Freezing drizzle'],[57,'Freezing drizzle'],[61,'Light rain'],[63,'Rain'],[65,'Heavy rain'],
  [66,'Freezing rain'],[67,'Freezing rain'],[71,'Light snow'],[73,'Snow'],[75,'Heavy snow'],
  [77,'Snow grains'],[80,'Light rain showers'],[81,'Rain showers'],[82,'Heavy showers'],
  [85,'Snow showers'],[86,'Heavy snow showers'],[95,'Thunderstorm'],[96,'Thunderstorm with hail'],[99,'Thunderstorm with hail'],
]);
export const condition = code => conditions.get(code) || 'Unknown conditions';
export async function getWeather(signal) {
  const params=new URLSearchParams({
    latitude:'1.4748', longitude:'124.8421', timezone:'Asia/Makassar',
    current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
    hourly:'temperature_2m,weather_code', forecast_days:'2',
  });
  const response=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal});
  if(!response.ok) throw new Error('Weather service unavailable');
  const data=await response.json();
  if(!data.current || !Number.isFinite(data.current.temperature_2m)) throw new Error('Invalid weather response');
  return data;
}
export function hourlyReadout(data) {
  const index=data.hourly.time.findIndex(t=>t.slice(0,13)>=data.current.time.slice(0,13));
  return data.hourly.time.slice(Math.max(index,0),Math.max(index,0)+6).map((time,i)=>{
    const k=Math.max(index,0)+i;
    return {time:time.slice(11,16),temp:data.hourly.temperature_2m[k],code:data.hourly.weather_code[k]};
  });
}
