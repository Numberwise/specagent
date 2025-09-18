import { 
  IconBrandReact, 
  IconApi, 
  IconDeviceMobile, 
  IconDeviceDesktop,
  IconPackage,
  IconStack,
  IconFolder
} from '@tabler/icons-react';

interface ProjectIconProps {
  type: 'webapp' | 'api' | 'fullstack' | 'mobile' | 'desktop' | 'library' | 'default';
  size?: number;
  className?: string;
}

export function ProjectIcon({ type, size = 20, className }: ProjectIconProps) {
  const iconProps = {
    size,
    className,
    stroke: 1.5
  };

  switch (type) {
    case 'webapp':
      return <IconBrandReact {...iconProps} />;
    case 'api':
      return <IconApi {...iconProps} />;
    case 'fullstack':
      return <IconStack {...iconProps} />;
    case 'mobile':
      return <IconDeviceMobile {...iconProps} />;
    case 'desktop':
      return <IconDeviceDesktop {...iconProps} />;
    case 'library':
      return <IconPackage {...iconProps} />;
    default:
      return <IconFolder {...iconProps} />;
  }
}