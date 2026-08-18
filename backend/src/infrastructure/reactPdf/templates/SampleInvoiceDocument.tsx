// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck - @react-pdf/renderer class components incompatible with React 19 JSX types
import { View, Text, StyleSheet } from '@react-pdf/renderer';

import { PdfLayout } from '@/infrastructure/reactPdf/components/PdfLayout';

import type { ReactElement } from 'react';

export interface SampleInvoiceDocumentOptionsInterface {
  invoiceNumber: string;
  date: string;
  customerName: string;
  customerAddress: string;
  items: { description: string; quantity: number; unitPrice: number }[];
  totalAmount: number;
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 30,
    borderBottomWidth: 2,
    borderBottomColor: '#2c5aa0',
    paddingBottom: 15,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    color: '#2c5aa0',
  },
  subtitle: {
    fontSize: 10,
    color: '#888',
    marginTop: 4,
  },
  infoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  infoBlock: {
    width: '45%',
  },
  label: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
  },
  value: {
    fontSize: 11,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    padding: 8,
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
  },
  tableRow: {
    flexDirection: 'row',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    fontSize: 10,
  },
  colDescription: { flex: 3 },
  colQuantity: { flex: 1, textAlign: 'center' },
  colPrice: { flex: 1, textAlign: 'right' },
  colTotal: { flex: 1, textAlign: 'right' },
  totalRow: {
    flexDirection: 'row',
    padding: 10,
    marginTop: 10,
    backgroundColor: '#2c5aa0',
  },
  totalLabel: {
    flex: 5,
    textAlign: 'right',
    fontFamily: 'Helvetica-Bold',
    fontSize: 14,
    color: '#fff',
    paddingRight: 10,
  },
  totalValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: 'Helvetica-Bold',
    fontSize: 14,
    color: '#fff',
  },
});

export function createSampleInvoiceDocument(options: SampleInvoiceDocumentOptionsInterface): ReactElement {
  const { invoiceNumber, date, customerName, customerAddress, items, totalAmount } = options;

  return (
    <PdfLayout>
      <View style={styles.header}>
        <Text style={styles.title}>FACTURE</Text>
        <Text style={styles.subtitle}>N° {invoiceNumber}</Text>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.infoBlock}>
          <Text style={styles.label}>DATE</Text>
          <Text style={styles.value}>{date}</Text>
        </View>
        <View style={styles.infoBlock}>
          <Text style={styles.label}>CLIENT</Text>
          <Text style={styles.value}>{customerName}</Text>
          <Text style={styles.value}>{customerAddress}</Text>
        </View>
      </View>

      <View style={styles.tableHeader}>
        <Text style={styles.colDescription}>Description</Text>
        <Text style={styles.colQuantity}>Qté</Text>
        <Text style={styles.colPrice}>Prix unit.</Text>
        <Text style={styles.colTotal}>Total</Text>
      </View>

      {items.map((item, index) => (
        <View key={index} style={styles.tableRow}>
          <Text style={styles.colDescription}>{item.description}</Text>
          <Text style={styles.colQuantity}>{item.quantity}</Text>
          <Text style={styles.colPrice}>{item.unitPrice.toFixed(2)} €</Text>
          <Text style={styles.colTotal}>{(item.quantity * item.unitPrice).toFixed(2)} €</Text>
        </View>
      ))}

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>TOTAL</Text>
        <Text style={styles.totalValue}>{totalAmount.toFixed(2)} €</Text>
      </View>
    </PdfLayout>
  );
}
