import React from 'react'
import { useParams } from 'react-router-dom';
import FormTechSpec from '../components/forms/FormTechSpec';
import FormPurchase from '../components/forms/FormPurchase';
import FormCommercialOffer from '../components/forms/FormCommercialOffer';
import DocumentGeneratorForm from '../components/forms/DocumentGeneratorForm';

export default function ChatGenerate() {
  const { id } = useParams();

  return (
    <div>
      <DocumentGeneratorForm />
    </div>
  )
}
