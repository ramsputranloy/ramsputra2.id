import test from 'node:test';
import assert from 'node:assert/strict';
import { condition, hourlyReadout, getWeather } from '../src/weather.js';

test('maps weather codes and selects upcoming hours',()=>{
  assert.equal(condition(61),'Light rain');
  assert.equal(condition(-1),'Unknown conditions');
  const data={current:{time:'2026-12-21T14:15'},hourly:{
    time:['2026-12-21T13:00','2026-12-21T14:00','2026-12-21T15:00'],
    temperature_2m:[28,29,30],weather_code:[0,2,61]
  }};
  assert.deepEqual(hourlyReadout(data),[
    {time:'14:00',temp:29,code:2},{time:'15:00',temp:30,code:61}
  ]);
});
test('requests Manado conditions from Open-Meteo',async t=>{
  const original=globalThis.fetch;
  t.after(()=>{globalThis.fetch=original;});
  globalThis.fetch=async url=>{
    const request=new URL(url);
    assert.equal(request.hostname,'api.open-meteo.com');
    assert.equal(request.searchParams.get('timezone'),'Asia/Makassar');
    assert.equal(request.searchParams.get('latitude'),'1.4748');
    return {ok:true,json:async()=>({current:{temperature_2m:28}})};
  };
  assert.equal((await getWeather()).current.temperature_2m,28);
  globalThis.fetch=async()=>({ok:false});
  await assert.rejects(getWeather(),/unavailable/);
});
