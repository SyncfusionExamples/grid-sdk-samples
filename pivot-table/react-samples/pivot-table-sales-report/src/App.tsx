import { useRef, type ReactNode } from 'react';
import {
  PivotViewComponent,
  Inject,
  Toolbar,
  HtmlExport,
  IDataOptions
} from '@syncfusion/ej2-react-pivotview';
import { salesData } from './data';

const formatSettings = [{ name: 'Sales', format: 'C0' }];
const monthOrder = [{ name: 'Month', order: 'None' as const }];

// Step 1: total sales and average order side by side (same field listed twice).
const totals: IDataOptions = {
  dataSource: salesData,
  expandAll: false,
  formatSettings,
  rows: [{ name: 'Product' }],
  columns: [{ name: 'Region' }],
  values: [
    { name: 'Sales', caption: 'Total sales', type: 'Sum' },
    { name: 'Sales', caption: 'Average order', type: 'Avg' }
  ]
};

// Step 2: change from the previous month, as a percentage.
const change: IDataOptions = {
  dataSource: salesData,
  expandAll: false,
  formatSettings,
  sortSettings: monthOrder,
  rows: [{ name: 'Month' }],
  columns: [],
  values: [
    { name: 'Sales', caption: 'Monthly sales', type: 'Sum' },
    { name: 'Sales', caption: 'Change %', type: 'PercentageOfDifferenceFrom', baseField: 'Month', baseItem: '(previous)' }
  ]
};

// Step 3: keep the top 10 percent of customers by sales.
const top: IDataOptions = {
  dataSource: salesData,
  expandAll: false,
  formatSettings,
  rows: [{ name: 'Customer' }],
  columns: [],
  values: [{ name: 'Sales', caption: 'Total sales' }],
  allowValueFilter: true,
  filterSettings: [{ name: 'Customer', type: 'Value', measure: 'Sales', condition: 'Top', value1: '10', mode: 'Percent' }]
};

// Step 4: year-to-date running total next to monthly sales.
const ytd: IDataOptions = {
  dataSource: salesData,
  expandAll: false,
  formatSettings,
  sortSettings: monthOrder,
  rows: [{ name: 'Month' }],
  columns: [],
  values: [
    { name: 'Sales', caption: 'Monthly sales', type: 'Sum' },
    { name: 'Sales', caption: 'Year to date', type: 'RunningTotals', runningTotalDirection: 'Column' }
  ]
};

const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const totalSales = salesData.reduce((sum, r) => sum + r.Sales, 0);

function Step({ n, question, tip, children }: { n: number; question: string; tip: string; children: ReactNode }) {
  return (
    <section className="step">
      <h2>
        <span className="badge">{n}</span> {question}
      </h2>
      <p className="tip">{tip}</p>
      {children}
    </section>
  );
}

export default function App() {
  const shareRef = useRef<PivotViewComponent>(null);

  return (
    <div className="page">
      <h1>2026 sales review</h1>
      <p className="hint">One dataset, five questions. Each step below answers one with the React Pivot Table.</p>

      <div className="kpis">
        <div className="kpi"><span>Total sales</span><strong>{money(totalSales)}</strong></div>
        <div className="kpi"><span>Orders</span><strong>{salesData.length}</strong></div>
        <div className="kpi"><span>Average order</span><strong>{money(totalSales / salesData.length)}</strong></div>
      </div>

      <Step n={1} question="What do we sell, and how big is a typical order?" tip="Sales is listed twice in values: once as a sum, once as an average.">
        <PivotViewComponent id="StepTotals" height={330} dataSourceSettings={totals} />
      </Step>

      <Step n={2} question="Are we growing month on month?" tip="A percentage difference compares each month with the previous one.">
        <PivotViewComponent id="StepChange" height={460} dataSourceSettings={change} />
      </Step>

      <Step n={3} question="Which customers make up the top 10 percent?" tip="A Top 10 percent value filter. Change 'Top' to 'Bottom' to see who needs attention.">
        <PivotViewComponent id="StepTop" height={220} dataSourceSettings={top} />
      </Step>

      <Step n={4} question="How are we doing this year so far?" tip="A running total accumulates down the months.">
        <PivotViewComponent id="StepYtd" height={460} dataSourceSettings={ytd} />
      </Step>

      <Step n={5} question="How do I share this?" tip="Export the table as an image or HTML, or open it full screen from the toolbar.">
        <div className="actions">
          <button className="action" onClick={() => shareRef.current?.exportToImage('PNG', { fileName: 'sales' })}>Export PNG</button>
          <button className="action" onClick={() => shareRef.current?.exportToHTML({ fileName: 'sales' })}>Export HTML</button>
        </div>
        <PivotViewComponent
          ref={shareRef}
          id="StepShare"
          height={330}
          dataSourceSettings={totals}
          showToolbar
          toolbar={['FullScreen']}
          allowImageExport
          allowHtmlExport
        >
          <Inject services={[Toolbar, HtmlExport]} />
        </PivotViewComponent>
      </Step>
    </div>
  );
}
