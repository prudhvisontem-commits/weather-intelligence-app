import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  type LucideIcon,
} from 'lucide-react';

export function getWeatherDetails(code: number, currentTemp?: number): {
  label: string;
  Icon: LucideIcon;
  recommendations: {
    commute: string;
    outfit: string;
    activity: string;
  };
} {
  const tempContext = currentTemp !== undefined ? currentTemp : 20;

  let outfit = 'A light jacket or layered sweater is recommended.';
  if (tempContext < 5) outfit = 'Heavy winter coat, gloves, and a scarf are essential.';
  else if (tempContext < 12) outfit = 'A warm jacket and layers are recommended for the chill.';
  else if (tempContext > 25) outfit = 'Light, breathable fabrics like cotton or linen are best.';
  else if (tempContext > 30) outfit = 'Extremely light clothing. Stay hydrated and wear a hat!';

  if (code === 0) {
    return {
      label: 'Clear sky',
      Icon: Sun,
      recommendations: {
        commute: 'Optimal conditions. Clear roads and excellent visibility.',
        outfit,
        activity: 'Perfect for outdoor running or cycling. UV levels may be high, so apply sunscreen.',
      }
    };
  }
  if (code === 1 || code === 2) {
    return {
      label: 'Partly cloudy',
      Icon: CloudSun,
      recommendations: {
        commute: 'Smooth commute expected with good visibility.',
        outfit,
        activity: 'Great weather for a walk or outdoor activities. Minimal disruptions expected.',
      }
    };
  }
  if (code === 3) {
    return {
      label: 'Overcast',
      Icon: Cloud,
      recommendations: {
        commute: 'Standard conditions. No glare from the sun, but keep headlights on if dim.',
        outfit,
        activity: 'A bit gloomy, but good for staying productive or a cozy cafe visit.',
      }
    };
  }
  if (code === 45 || code === 48) {
    return {
      label: 'Fog',
      Icon: CloudFog,
      recommendations: {
        commute: 'Drive carefully and use fog lights. Maintain a safe following distance.',
        outfit,
        activity: 'Outdoor activities might be hampered by low visibility. Consider indoor alternatives.',
      }
    };
  }
  if (code === 51 || code === 53 || code === 55 || code === 56 || code === 57) {
    return {
      label: 'Drizzle',
      Icon: CloudDrizzle,
      recommendations: {
        commute: 'Roads may be slightly slick. Leave a few minutes early.',
        outfit: 'A water-resistant outer layer or small umbrella is recommended. ' + outfit,
        activity: 'Light outdoor activities are fine if you do not mind getting a bit damp.',
      }
    };
  }
  if (code === 61 || code === 63 || code === 65 || code === 66 || code === 67 || code === 80 || code === 81 || code === 82) {
    return {
      label: 'Rain',
      Icon: CloudRain,
      recommendations: {
        commute: 'Expect traffic delays. Use windshield wipers and reduce speed.',
        outfit: "You'll definitely need an umbrella and waterproof shoes. " + outfit,
        activity: 'Best to move plans indoors. Great time for a museum or movie.',
      }
    };
  }
  if (code === 71 || code === 73 || code === 75 || code === 77 || code === 85 || code === 86) {
    return {
      label: 'Snow',
      Icon: CloudSnow,
      recommendations: {
        commute: 'Winter driving conditions. Watch for ice and allow extra travel time.',
        outfit: 'Dress warmly in layers with a heavy winter coat, gloves, and waterproof boots.',
        activity: 'Great day for winter sports or building a snowman, otherwise stay cozy by the fire!',
      }
    };
  }
  if (code === 95 || code === 96 || code === 99) {
    return {
      label: 'Thunderstorm',
      Icon: CloudLightning,
      recommendations: {
        commute: 'Hazardous conditions. Avoid driving if possible. Watch for flooding.',
        outfit: 'Stay indoors! If you must go out, carry a sturdy umbrella and raincoat.',
        activity: 'Cancel outdoor activities. Stay safe inside away from windows.',
      }
    };
  }
  
  return {
    label: 'Unknown',
    Icon: Cloud,
    recommendations: {
      commute: 'Conditions are uncertain. Drive with standard precautions.',
      outfit,
      activity: 'Keep plans flexible and check the sky before heading out.',
    }
  };
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
