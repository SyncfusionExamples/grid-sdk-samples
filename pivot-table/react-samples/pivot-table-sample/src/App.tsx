import { useMemo, useRef, useState } from 'react';
import {
  PivotViewComponent,
  Inject,
  FieldList,
  Toolbar,
  FlatLayout,
  HtmlExport,
  ExcelExport,
  PDFExport,
  IDataOptions
} from '@syncfusion/ej2-react-pivotview';
import { salesData } from './data';

type ReportKey = 'totals' | 'change' | 'top' | 'ytd' | 'dates' | 'flat' | 'csv';

// Group fields into nested folders in the field list with slash-separated paths.
const fieldMapping = [
  { name: 'Customer', groupName: 'Customers/Accounts' },
  { name: 'Region', groupName: 'Customers/Location' },
  { name: 'Product', groupName: 'Catalog/Products' },
  { name: 'Category', groupName: 'Catalog/Categories' }
];

const formatSettings = [
  { name: 'Sales', format: 'C0' },
  { name: 'OrderDate', type: 'Date' as const, format: 'dd MMM yyyy' }
];

const monthOrder = [{ name: 'Month', order: 'None' as const }];

const reports: Record<ReportKey, { label: string; question: string; settings: IDataOptions }> = {
  // 1. Repeat one field in Values with its own aggregation and caption.
  totals: {
    label: '1. Totals and averages',
    question: 'How much do we sell, and how big is a typical order?',
    settings: {
      dataSource: salesData,
      expandAll: false,
      fieldMapping,
      formatSettings,
      rows: [{ name: 'Product' }],
      columns: [{ name: 'Region' }],
      values: [
        { name: 'Sales', caption: 'Total sales', type: 'Sum' },
        { name: 'Sales', caption: 'Average order', type: 'Avg' }
      ]
    }
  },
  // 2. Compare each month with the previous one.
  change: {
    label: '2. Change over time',
    question: 'Are we growing month on month?',
    settings: {
      dataSource: salesData,
      expandAll: false,
      fieldMapping,
      formatSettings,
      sortSettings: monthOrder,
      rows: [{ name: 'Month' }],
      columns: [],
      values: [
        { name: 'Sales', caption: 'Monthly sales', type: 'Sum' },
        { name: 'Sales', caption: 'Change %', type: 'PercentageOfDifferenceFrom', baseField: 'Month', baseItem: '(previous)' }
      ]
    }
  },
  // 3. Keep the top 10 percent of customers by sales.
  top: {
    label: '3. Top customers',
    question: 'Which customers make up the top 10 percent?',
    settings: {
      dataSource: salesData,
      expandAll: false,
      fieldMapping,
      formatSettings,
      rows: [{ name: 'Customer' }],
      columns: [],
      values: [{ name: 'Sales', caption: 'Total sales', type: 'Sum' }],
      allowValueFilter: true,
      filterSettings: [
        { name: 'Customer', type: 'Value', measure: 'Sales', condition: 'Top', value1: '10', mode: 'Percent' }
      ]
    }
  },
  // 4. Running totals accumulate down the rows.
  ytd: {
    label: '4. Year to date',
    question: 'What is the running total for the year?',
    settings: {
      dataSource: salesData,
      expandAll: false,
      fieldMapping,
      formatSettings,
      sortSettings: monthOrder,
      rows: [{ name: 'Month' }],
      columns: [],
      values: [
        { name: 'Sales', caption: 'Monthly sales', type: 'Sum' },
        { name: 'Sales', caption: 'Year to date', type: 'RunningTotals', runningTotalDirection: 'Column' }
      ]
    }
  },
  // 4b. Min and Max work on date fields.
  dates: {
    label: '4b. First and last order',
    question: 'When was the first and last order in each region?',
    settings: {
      dataSource: salesData,
      expandAll: false,
      fieldMapping,
      formatSettings,
      rows: [{ name: 'Region' }],
      columns: [],
      values: [
        { name: 'OrderDate', caption: 'First order', type: 'Min' },
        { name: 'OrderDate', caption: 'Last order', type: 'Max' }
      ]
    }
  },
  // 5. Flat view lists the source records behind the totals.
  flat: {
    label: '5. Flat view',
    question: 'Which records are behind these totals?',
    settings: {
      dataSource: salesData,
      expandAll: false,
      fieldMapping,
      formatSettings,
      rows: [{ name: 'Product' }],
      columns: [{ name: 'Region' }],
      values: [{ name: 'Sales', caption: 'Total sales', type: 'Sum' }]
    }
  },
  // CSV data with a semicolon delimiter and a quoted field that contains a semicolon.
  csv: {
    label: 'CSV with semicolons',
    question: 'Can I load a semicolon-separated CSV file?',
    settings: {
      type: 'CSV',
      url: '/sales-semicolon.csv',
      delimiter: ';',
      expandAll: false,
      rows: [{ name: 'Product' }],
      columns: [{ name: 'Region' }],
      values: [{ name: 'Sales', caption: 'Total sales', type: 'Sum' }]
    }
  }
};

export default function App() {
  const [key, setKey] = useState<ReportKey>('totals');
  const pivotRef = useRef<PivotViewComponent>(null);
  const report = reports[key];
  const isFlat = key === 'flat';

  const gridSettings = useMemo(() => ({ layout: (isFlat ? 'Flat' : 'Compact') as 'Flat' | 'Compact' }), [isFlat]);

  return (
    <div className="page">
      <h1>Sales analysis with the React Pivot Table</h1>
      <p className="hint">Choose a report, then try full screen and export.</p>
      <div className="tabs">
        {(Object.keys(reports) as ReportKey[]).map((k) => (
          <button key={k} className="tab" aria-pressed={k === key} onClick={() => setKey(k)}>
            {reports[k].label}
          </button>
        ))}
      </div>
      <p className="question">{report.question}</p>
      <div className="actions">
        <button className="action" onClick={() => pivotRef.current?.setFullScreen(true)}>
          Full screen
        </button>
        <button className="action" onClick={() => pivotRef.current?.exportToImage('PNG', { fileName: 'pivot-report' })}>
          Export PNG
        </button>
        <button className="action" onClick={() => pivotRef.current?.exportToHTML({ fileName: 'pivot-report' })}>
          Export HTML
        </button>
      </div>
      <PivotViewComponent
        ref={pivotRef}
        id="PivotView"
        height={460}
        dataSourceSettings={report.settings}
        gridSettings={gridSettings}
        showFieldList={true}
        showToolbar={true}
        toolbar={['Layout', 'Export', 'FullScreen', 'FieldList']}
        allowHtmlExport={true}
        allowImageExport={true}
        allowExcelExport={true}
        allowPdfExport={true}
      >
        <Inject services={[FieldList, Toolbar, FlatLayout, HtmlExport, ExcelExport, PDFExport]} />
      </PivotViewComponent>
    </div>
  );
}
