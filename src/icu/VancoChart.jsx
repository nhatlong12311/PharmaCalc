import {useLayoutEffect, useRef} from 'react';
import {drawChart} from '../chart.js';
import {reading} from './reading.js';
import '../chart.css';
import './vanco-chart.css';

const fmt = (value,bounds) => reading(['',value,'',3,bounds]);

function IntermittentChart({chart}) {
  const host = useRef(null);
  const {peak, trough, ke, interval, infusion, c1, c2, t1, t2} = chart;
  useLayoutEffect(() => {
    // One steady-state interval. The infusion trapezoid connects the previous
    // trough to the end-of-infusion peak. Both sampling times use the same origin.
    const points = [[0, trough], [infusion, peak]];
    for (let i = 1; i < 24; i++) {
      points.push([infusion * i / 24, trough + (peak - trough) * i / 24]);
    }
    const times = new Set([t1, t2, interval]);
    for (let i = 1; i < 144; i++) times.add(infusion + (interval - infusion) * i / 144);
    for (const time of times) {
      points.push([time, time === interval ? trough : peak * Math.exp(-ke * (time - infusion))]);
    }
    drawChart(host.current, {
      title: 'Nồng độ trong một khoảng liều',
      hours: interval,
      series: [{name: 'Ước tính', points}],
      samples: [[t1, c1], [t2, c2]]
    });
  }, [peak, trough, ke, interval, infusion, c1, c2, t1, t2]);

  return <div className="vanco-chart">
    <div ref={host}/>
    <p>Thời gian tính từ lúc bắt đầu truyền.</p>
    <span className="vanco-chart-alt">
      Nồng độ ước tính ở trạng thái ổn định tăng từ {fmt(trough)} lên {fmt(peak)} mg/L
      trong {fmt(infusion)} giờ truyền rồi giảm về mức đáy ở giờ {fmt(interval)}.
      Mẫu 1 đo được {fmt(c1)} mg/L ở giờ {fmt(t1)}. Mẫu 2 đo được {fmt(c2)} mg/L ở giờ {fmt(t2)}.
    </span>
  </div>;
}

function ContinuousChart({css, cssTarget}) {
  // One Css observation describes exposure at steady state, not a time series.
  const upper = Math.max(40, Math.ceil(Math.max(css, cssTarget) / 10) * 10);
  const position = value => value / upper * 100 + '%';
  return <figure className="vanco-chart">
    <figcaption>Nồng độ ổn định (Css)</figcaption>
    <div className="vanco-css-values">
      <span><i className="vanco-obs"/>Đo được <b>{fmt(css,[20,25])} mg/L</b></span>
      <span><i className="vanco-target"/>Đích <b>{fmt(cssTarget)} mg/L</b></span>
    </div>
    <div className="vanco-css-scale" aria-hidden="true">
      <div className="vanco-css-band" style={{left:position(20), width:position(5)}}/>
      <i className="vanco-target" style={{left:position(cssTarget)}}/>
      <i className="vanco-obs" style={{left:position(css)}}/>
      {[0, 1, 2, 3, 4].map(tick=>
        <span key={tick} style={{left:tick*25+'%'}}>{fmt(upper*tick/4)}</span>
      )}
    </div>
    <p className="vanco-css-legend">Khoảng đích 20–25 mg/L</p>
  </figure>;
}

export function VancoChart({chart}) {
  if (chart?.kind === 'intermittent') return <IntermittentChart chart={chart}/>;
  if (chart?.kind === 'continuous') return <ContinuousChart css={chart.css} cssTarget={chart.cssTarget}/>;
  return null;
}
