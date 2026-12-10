# @karan/data-table

Harici React + TypeScript projelerine kolayca entegre edilebilen, bağımsız, tip güvenli DataTable paketi.

## Özellikler

- **Sıralama (Sorting)**: Metin, sayı, tarih (`DD.MM.YYYY` & ISO), boolean ve fonksiyon accessor desteği.
- **Filtreleme**:
  - Genel arama ve aktif sütun içi vurgulama
  - Sütun bazlı çoklu seçim filtresi (`FilterDropdown`)
  - İki koşullu VE/VEYA gelişmiş filtreleme (`AdvancedFilterModal`)
- **Gruplama (Grouping)**: Sürükle-bırak ile çok seviyeli gruplama (`GroupingZone`), genişlet/daralt durumu.
- **Sütun Yönetimi**: Sürükle-bırak sütun sıralama, sürükleyerek yeniden boyutlandırma, çift tıkla otomatik sığdırma, sütun gizleme/gösterme (`ColumnSelectorPanel`, `ColumnVisibilityMenu`), sağ tık bağlam menüsü (`TableContextMenu`).
- **Kalıcılık (Persistence)**: `tableId` verildiğinde sütun genişlikleri, sırası, gizli sütunlar, gruplama ve sayfa boyutu `localStorage` üzerinde saklanır; sağ tık menüsünden tek tıkla sıfırlanabilir.
- **Sunucu Taraflı Mod**: `pagination={{ serverSide: true, ... }}` ile sayfalama, arama, filtre ve sıralama entegrasyonu.
- **Klavye Kısayolları**: `Insert` (Yeni), `Ctrl+Delete` (Sil), `↑/↓` (Satır seçimi), `Çift Enter` (Düzenle), seçili satırda yazarak artımlı arama (`Backspace` / `Esc`).
- **CSV Dışa Aktarım**: `enableExport` ile Türkçe Excel uyumlu (UTF-8 BOM) CSV indirme.
- **Çoklu Dil & Tema**: `labels` ve `locale` prop'ları + `--dt-primary` CSS değişkeni desteği.

## Kurulum

### GitHub'dan veya Yerel Klasörden Kurulum

```bash
# Doğrudan GitHub reposundan
npm install github:eyupmustafa/react-data-table

# Veya yerel klasörden
npm install /dosya/yolu/packages/data-table
```

Eş bağımlılıklar (`peerDependencies`): `react >= 18`, `react-dom >= 18`.

## Kullanım

```tsx
import { DataTable, type Column } from '@karan/data-table';
import '@karan/data-table/style.css';

interface Urun {
  id: string;
  kod: string;
  ad: string;
  fiyat: number;
  tarih: string;
  aktif: boolean;
}

const columns: Column<Urun>[] = [
  { header: 'Kod', accessor: 'kod', dataType: 'text' },
  { header: 'Ürün Adı', accessor: 'ad', dataType: 'text' },
  { header: 'Fiyat', accessor: 'fiyat', dataType: 'number' },
  { header: 'Tarih', accessor: 'tarih', dataType: 'date' },
  { header: 'Aktif', accessor: 'aktif', dataType: 'boolean' },
];

export function UrunTablosu({ data }: { data: Urun[] }) {
  return (
    <DataTable
      data={data}
      columns={columns}
      tableId="urun_listesi"
      enableExport
      onNew={() => console.log('Yeni kayıt')}
      onRowEdit={(row) => console.log('Düzenle', row)}
      onRowDelete={(row) => console.log('Sil', row)}
    />
  );
}
```

### Tema Özelleştirme

Ana CSS dosyanızda `--dt-primary` değişkenini tanımlayarak ana rengi değiştirebilirsiniz:

```css
:root {
  --dt-primary: #0f766e;
  --dt-primary-dark: #115e59;
}
```
