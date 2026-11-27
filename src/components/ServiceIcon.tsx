import {
  Activity,
  Ambulance,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  FlaskConical,
  HeartHandshake,
  HeartPulse,
  ScanLine,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
} from 'lucide-react';

interface ServiceIconProps {
  name: string;
  className?: string;
}

export default function ServiceIcon({name, className = 'w-5 h-5'}: ServiceIconProps) {
  switch (name) {
    case 'HeartPulse':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'Brain':
      return <Brain className={className} aria-hidden="true" />;
    case 'Bone':
      return <Bone className={className} aria-hidden="true" />;
    case 'Baby':
      return <Baby className={className} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} aria-hidden="true" />;
    case 'Smile':
      return <Smile className={className} aria-hidden="true" />;
    case 'Ear':
      return <Ear className={className} aria-hidden="true" />;
    case 'Eye':
      return <Eye className={className} aria-hidden="true" />;
    case 'Activity':
      return <Activity className={className} aria-hidden="true" />;
    case 'ScanLine':
      return <ScanLine className={className} aria-hidden="true" />;
    case 'FlaskConical':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'Ambulance':
      return <Ambulance className={className} aria-hidden="true" />;
    case 'Stethoscope':
    default:
      return <Stethoscope className={className} aria-hidden="true" />;
  }
}
