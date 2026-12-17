import { ReactElement } from 'react';

type LabeledDataProps = {
  label: string;
  value?: string | number | ReactElement | null;
  defaultValue?: string | number;
  style?: any;
  isActive?: boolean;
} | null;

export type Props = LabeledDataProps;
