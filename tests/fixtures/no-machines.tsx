import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import { DxfCalculatorView } from '../../src/components/dxf/DxfCalculatorView';

createRoot(document.getElementById('fixture-root')!).render(
  <div className="min-h-screen bg-[#0d1014] p-4 text-slate-100">
    <DxfCalculatorView
      machines={[]}
      materials={[]}
      onRecordConsumption={() => undefined}
      onCreateOrderFromCalc={() => undefined}
      onNotify={() => undefined}
    />
  </div>,
);
