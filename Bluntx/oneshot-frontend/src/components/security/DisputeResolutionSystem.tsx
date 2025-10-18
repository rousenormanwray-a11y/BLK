import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  Warning, 
  FileText, 
  Camera, 
  Play, 
  Mic, 
  Send, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  MessageSquare, 
  Paperclip, 
  Eye, 
  Download,
  Filter,
  Search,
  Calendar,
  Flag,
  Gavel,
  Scale,
  FileImage,
  FileVideo,
  FileAudio,
  ChevronDown,
  ChevronUp,
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Clock3,
  WarningCircle,
  Info,
  CheckCircle2,
  X,
  Plus,
  Pencil,
  Trash2,
  FloppyDisk,
  RefreshCw,
  ExternalLink,
  Copy,
  Share2,
  Bell,
  Gear,
  MoreVertical,
  Archive,
  Tag,
  Hash,
  AtSign,
  DollarSign,
  TrendingUp,
  TrendDown,
  ChartBar3,
  ChartPie,
  Activity,
  Zap,
  Target,
  Award,
  Trophy,
  Medal,
  Crown,
  Gem,
  Sparkles,
  Heart,
  ThumbsUp as Like,
  MessageSquare as Comment,
  Share,
  Bookmark,
  BookmarkCheck,
  Flag as Report,
  Shield,
  Lock,
  Unlock,
  Key,
  Fingerprint,
  Scan,
  QrCode,
  Wifi,
  WifiOff,
  Signal,
  SignalZero,
  SignalLow,
  SignalMedium,
  SignalHigh,
  Battery,
  BatteryLow,
  BatteryMedium,
  BatteryHigh,
  BatteryFull,
  Power,
  PowerOff,
  Play,
  Pause,
  Stop,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Mic as Microphone,
  MicOff,
  Headphones,
  Speaker,
  Radio,
  Tv,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Desktop,
  Server,
  Database,
  HardDrive,
  Cpu,
  MemoryStick,
  Wifi as Network,
  Router,
  Modem,
  Antenna,
  Satellite,
  Globe,
  Map,
  Navigation,
  Compass,
  Location,
  Pin,
  Home,
  Building,
  Store,
  Bank,
  Hospital,
  School,
  University,
  Library,
  Museum,
  Theater,
  Stadium,
  Park,
  Tree,
  Flower,
  Leaf,
  Sun,
  Moon,
  Star as StarIcon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Wind,
  Thermometer,
  Droplets,
  Umbrella,
  Rainbow,
  Snowflake,
  Flame,
  Zap as Lightning,
  Mountain,
  Waves,
  Fish,
  Bird,
  Cat,
  Dog,
  Rabbit,
  Bear,
  Lion,
  Tiger,
  Elephant,
  Monkey,
  Panda,
  Koala,
  Penguin,
  Owl,
  Eagle,
  Butterfly,
  Bee,
  Ant,
  Spider,
  Snail,
  Turtle,
  Frog,
  Lizard,
  Snake,
  Dragon,
  Unicorn,
  Alien,
  Robot,
  Ghost,
  Skull,
  Crossbones,
  Bomb,
  Gun,
  Sword,
  Shield as ShieldIcon,
  Helmet,
  Armor,
  Crown as CrownIcon,
  Scepter,
  Orb,
  Ring,
  Gem as GemIcon,
  Diamond,
  Ruby,
  Emerald,
  Sapphire,
  Pearl,
  Coin,
  Banknote,
  CreditCard,
  Wallet,
  Purse,
  Bag,
  Backpack,
  Suitcase,
  Box,
  Package,
  Gift,
  Present,
  Balloon,
  Party,
  Cake,
  Cookie,
  Pizza,
  Hamburger,
  Hotdog,
  Sandwich,
  Salad,
  Soup,
  Coffee,
  Tea,
  Beer,
  Wine,
  Cocktail,
  Juice,
  Water,
  Milk,
  Egg,
  Bread,
  Cheese,
  Butter,
  Honey,
  Sugar,
  Salt,
  Pepper,
  Spice,
  Herb,
  Fruit,
  Vegetable,
  Carrot,
  Potato,
  Tomato,
  Onion,
  Garlic,
  Lemon,
  Orange,
  Apple,
  Banana,
  Grape,
  Strawberry,
  Cherry,
  Peach,
  Pear,
  Pineapple,
  Watermelon,
  Melon,
  Coconut,
  Avocado,
  Olive,
  Corn,
  Rice,
  Wheat,
  Barley,
  Oats,
  Quinoa,
  Lentil,
  Bean,
  Pea,
  Nut,
  Almond,
  Walnut,
  Peanut,
  Cashew,
  Pistachio,
  Hazelnut,
  Macadamia,
  Pecan,
  Chestnut,
  Seed,
  Sprout,
  Plant,
  Tree as TreeIcon,
  Flower as FlowerIcon,
  Rose,
  Tulip,
  Sunflower,
  Daisy,
  Lily,
  Orchid,
  Jasmine,
  Lavender,
  Mint,
  Basil,
  Oregano,
  Thyme,
  Rosemary,
  Sage,
  Parsley,
  Cilantro,
  Dill,
  Chive,
  Ginger,
  Turmeric,
  Cinnamon,
  Vanilla,
  Cocoa,
  Chocolate,
  Candy,
  Lollipop,
  IceCream,
  Popsicle,
  Donut,
  Muffin,
  Croissant,
  Bagel,
  Pretzel,
  Crackers,
  Chips,
  Popcorn,
  Nuts,
  Seeds,
  DriedFruit,
  Jerky,
  Sausage,
  Bacon,
  Ham,
  Chicken,
  Turkey,
  Beef,
  Pork,
  Lamb,
  Fish as FishIcon,
  Shrimp,
  Crab,
  Lobster,
  Oyster,
  Mussel,
  Clam,
  Scallop,
  Squid,
  Octopus,
  Eel,
  Salmon,
  Tuna,
  Cod,
  Halibut,
  Trout,
  Bass,
  Perch,
  Pike,
  Carp,
  Catfish,
  Tilapia,
  Mackerel,
  Sardine,
  Anchovy,
  Herring,
  Sole,
  Flounder,
  Snapper,
  Grouper,
  Mahi,
  Swordfish,
  Marlin,
  Shark,
  Whale,
  Dolphin,
  Seal,
  Walrus,
  Penguin as PenguinIcon,
  PolarBear,
  Reindeer,
  Moose,
  Elk,
  Deer,
  Antelope,
  Gazelle,
  Zebra,
  Giraffe,
  Hippo,
  Rhino,
  Buffalo,
  Bison,
  Yak,
  Camel,
  Llama,
  Alpaca,
  Goat,
  Sheep,
  Pig,
  Cow,
  Bull,
  Ox,
  Horse,
  Donkey,
  Mule,
  Pony,
  Unicorn as UnicornIcon,
  Pegasus,
  Dragon as DragonIcon,
  Phoenix,
  Griffin,
  Mermaid,
  Siren,
  Fairy,
  Elf,
  Dwarf,
  Giant,
  Troll,
  Ogre,
  Goblin,
  Orc,
  Demon,
  Angel,
  Devil,
  God,
  Goddess,
  Buddha,
  Jesus,
  Cross,
  Star as StarOfDavid,
  Crescent,
  Om,
  YinYang,
  Ankh,
  Eye as EyeOfHorus,
  Hand,
  Foot,
  Head,
  Brain,
  Heart as HeartIcon,
  Lungs,
  Liver,
  Kidney,
  Stomach,
  Intestine,
  Bone,
  Muscle,
  Skin,
  Hair,
  Eye as EyeIcon,
  Ear,
  Nose,
  Mouth,
  Tongue,
  Tooth,
  Lip,
  Cheek,
  Chin,
  Forehead,
  Eyebrow,
  Eyelash,
  Beard,
  Mustache,
  Sideburn,
  Whisker,
  Horn,
  Antler,
  Tusk,
  Fang,
  Claw,
  Talon,
  Hoof,
  Paw,
  Fin,
  Wing,
  Feather,
  Scale as ScaleIcon,
  Shell,
  Carapace,
  Exoskeleton,
  Fur,
  Wool,
  Leather,
  Silk,
  Cotton,
  Linen,
  Hemp,
  Jute,
  Bamboo,
  Wood,
  Bark,
  Branch,
  Twig,
  Leaf as LeafIcon,
  Needle,
  Thorn,
  Root,
  Bulb,
  Tuber,
  Rhizome,
  Corm,
  Stolon,
  Runner,
  Tendril,
  Vine,
  Creeper,
  Climber,
  Shrub,
  Bush,
  Hedge,
  Grass,
  Moss,
  Fern,
  Algae,
  Lichen,
  Mushroom,
  Toadstool,
  Mold,
  Bacteria,
  Virus,
  Cell,
  DNA,
  RNA,
  Protein,
  Enzyme,
  Hormone,
  Vitamin,
  Mineral,
  Calcium,
  Iron,
  Zinc,
  Magnesium,
  Potassium,
  Sodium,
  Phosphorus,
  Sulfur,
  Chlorine,
  Fluorine,
  Iodine,
  Selenium,
  Manganese,
  Copper,
  Chromium,
  Molybdenum,
  Cobalt,
  Nickel,
  Vanadium,
  Silicon,
  Boron,
  Arsenic,
  Lead,
  Mercury,
  Cadmium,
  Aluminum,
  Titanium,
  Gold,
  Silver,
  Platinum,
  Palladium,
  Rhodium,
  Iridium,
  Osmium,
  Ruthenium,
  Tungsten,
  Molybdenum as Moly,
  Tantalum,
  Niobium,
  Hafnium,
  Zirconium,
  Yttrium,
  Lanthanum,
  Cerium,
  Praseodymium,
  Neodymium,
  Promethium,
  Samarium,
  Europium,
  Gadolinium,
  Terbium,
  Dysprosium,
  Holmium,
  Erbium,
  Thulium,
  Ytterbium,
  Lutetium,
  Actinium,
  Thorium,
  Protactinium,
  Uranium,
  Neptunium,
  Plutonium,
  Americium,
  Curium,
  Berkelium,
  Californium,
  Einsteinium,
  Fermium,
  Mendelevium,
  Nobelium,
  Lawrencium,
  Rutherfordium,
  Dubnium,
  Seaborgium,
  Bohrium,
  Hassium,
  Meitnerium,
  Darmstadtium,
  Roentgenium,
  Copernicium,
  Nihonium,
  Flerovium,
  Moscovium,
  Livermorium,
  Tennessine,
  Oganesson
} from 'lucide-react';

interface Dispute {
  id: string;
  type: 'match_dispute' | 'payment_dispute' | 'venue_dispute' | 'user_conduct' | 'technical_issue' | 'other';
  status: 'open' | 'under_review' | 'resolved' | 'closed' | 'escalated';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  description: string;
  reporter: {
    id: string;
    nickname: string;
    avatar: string;
  };
  reported_user?: {
    id: string;
    nickname: string;
    avatar: string;
  };
  match_id?: string;
  venue_id?: string;
  evidence: Evidence[];
  admin_notes: string;
  resolution: string;
  created_at: string;
  updated_at: string;
  assigned_admin?: {
    id: string;
    nickname: string;
    avatar: string;
  };
  resolution_date?: string;
  escalation_reason?: string;
}

interface Evidence {
  id: string;
  type: 'image' | 'video' | 'audio' | 'document' | 'screenshot' | 'log';
  url: string;
  filename: string;
  size: number;
  uploaded_by: string;
  uploaded_at: string;
  description?: string;
}

interface DisputeResolutionSystemProps {
  className?: string;
}

const DisputeResolutionSystem: React.FC<DisputeResolutionSystemProps> = ({ className = '' }) => {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'open' | 'under_review' | 'resolved'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [showNewDisputeModal, setShowNewDisputeModal] = useState(false);
  const [showEvidenceModal, setShowEvidenceModal] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);

  // Fetch disputes from real API
  const { data: disputesData, isLoading: disputesLoading, refetch: refetchDisputes } = useQuery({
    queryKey: ['disputes', activeTab, filterPriority, filterType, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (activeTab !== 'all') params.append('status', activeTab);
      if (filterPriority !== 'all') params.append('priority', filterPriority);
      if (filterType !== 'all') params.append('type', filterType);
      if (searchTerm) params.append('search', searchTerm);
      
      const response = await apiService.get(`/admin/disputes?${params.toString()}`);
      return response;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  useEffect(() => {
    if (disputesData?.success && disputesData?.data) {
      setDisputes(disputesData.data);
      setIsLoading(false);
    }
  }, [disputesData]);

  // Fallback mock data for development
  useEffect(() => {
    const mockDisputes: Dispute[] = [
      {
        id: '1',
        type: 'match_dispute',
        status: 'open',
        priority: 'high',
        title: 'Match Result Disagreement',
        description: 'Player claims the match result was recorded incorrectly. They believe they won but the system shows a loss.',
        reporter: {
          id: 'user1',
          nickname: 'PoolMaster2024',
          avatar: '/avatars/user1.jpg'
        },
        reported_user: {
          id: 'user2',
          nickname: 'SnookerKing',
          avatar: '/avatars/user2.jpg'
        },
        match_id: 'match123',
        evidence: [
          {
            id: 'ev1',
            type: 'image',
            url: '/evidence/screenshot1.jpg',
            filename: 'match_screenshot.jpg',
            size: 1024000,
            uploaded_by: 'user1',
            uploaded_at: '2024-01-15T10:30:00Z',
            description: 'Screenshot showing final score'
          }
        ],
        admin_notes: '',
        resolution: '',
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z'
      },
      {
        id: '2',
        type: 'payment_dispute',
        status: 'under_review',
        priority: 'urgent',
        title: 'Payment Not Received',
        description: 'User claims they did not receive payment for a won match. The transaction shows as completed but funds are not in their wallet.',
        reporter: {
          id: 'user3',
          nickname: 'CashFlow',
          avatar: '/avatars/user3.jpg'
        },
        evidence: [
          {
            id: 'ev2',
            type: 'document',
            url: '/evidence/transaction_receipt.pdf',
            filename: 'transaction_receipt.pdf',
            size: 512000,
            uploaded_by: 'user3',
            uploaded_at: '2024-01-15T09:15:00Z',
            description: 'Transaction receipt from payment provider'
          }
        ],
        admin_notes: 'Payment provider contacted for verification',
        resolution: '',
        created_at: '2024-01-15T09:00:00Z',
        updated_at: '2024-01-15T11:30:00Z',
        assigned_admin: {
          id: 'admin1',
          nickname: 'AdminSarah',
          avatar: '/avatars/admin1.jpg'
        }
      }
    ];

    setTimeout(() => {
      setDisputes(mockDisputes);
      setIsLoading(false);
    }, 1000);
  }, []);

  const filteredDisputes = disputes.filter(dispute => {
    const matchesSearch = dispute.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dispute.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dispute.reporter.nickname.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = activeTab === 'all' || dispute.status === activeTab;
    const matchesPriority = filterPriority === 'all' || dispute.priority === filterPriority;
    const matchesType = filterType === 'all' || dispute.type === filterType;

    return matchesSearch && matchesStatus && matchesPriority && matchesType;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-yellow-600 bg-yellow-100';
      case 'under_review': return 'text-blue-600 bg-blue-100';
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'closed': return 'text-gray-600 bg-gray-100';
      case 'escalated': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'urgent': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'match_dispute': return <Trophy className="w-4 h-4" />;
      case 'payment_dispute': return <DollarSign className="w-4 h-4" />;
      case 'venue_dispute': return <Building className="w-4 h-4" />;
      case 'user_conduct': return <User className="w-4 h-4" />;
      case 'technical_issue': return <Gear className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getEvidenceIcon = (type: string) => {
    switch (type) {
      case 'image': return <FileImage className="w-4 h-4" />;
      case 'video': return <FileVideo className="w-4 h-4" />;
      case 'audio': return <FileAudio className="w-4 h-4" />;
      case 'document': return <FileText className="w-4 h-4" />;
      case 'screenshot': return <Camera className="w-4 h-4" />;
      case 'log': return <FileText className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  if (isLoading || disputesLoading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${className}`}>
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          <p className="text-gray-600">Loading dispute resolution system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Gavel className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Dispute Resolution</h1>
                <p className="text-sm text-gray-500">Manage and resolve user disputes</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowNewDisputeModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Dispute
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Disputes List */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search disputes..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={activeTab}
                    onChange={(e) => setActiveTab(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="all">All Status</option>
                    <option value="open">Open</option>
                    <option value="under_review">Under Review</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="all">All Priority</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="all">All Types</option>
                    <option value="match_dispute">Match Dispute</option>
                    <option value="payment_dispute">Payment Dispute</option>
                    <option value="venue_dispute">Venue Dispute</option>
                    <option value="user_conduct">User Conduct</option>
                    <option value="technical_issue">Technical Issue</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Disputes List */}
            <div className="space-y-4">
              {filteredDisputes.map((dispute) => (
                <motion.div
                  key={dispute.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedDispute(dispute)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(dispute.type)}
                            <span className="text-sm text-gray-500 capitalize">
                              {dispute.type.replace('_', ' ')}
                            </span>
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(dispute.status)}`}>
                            {dispute.status.replace('_', ' ')}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(dispute.priority)}`}>
                            {dispute.priority}
                          </span>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">{dispute.title}</h3>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{dispute.description}</p>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <User className="w-4 h-4" />
                              <span>{dispute.reporter.nickname}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(dispute.created_at).toLocaleDateString()}</span>
                            </div>
                            {dispute.evidence.length > 0 && (
                              <div className="flex items-center space-x-1">
                                <Paperclip className="w-4 h-4" />
                                <span>{dispute.evidence.length} evidence</span>
                              </div>
                            )}
                          </div>
                          {dispute.assigned_admin && (
                            <div className="flex items-center space-x-1">
                              <Shield className="w-4 h-4" />
                              <span>Assigned to {dispute.assigned_admin.nickname}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Dispute Details */}
          <div className="lg:col-span-1">
            {selectedDispute ? (
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="p-6 border-b">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">Dispute Details</h2>
                    <button
                      onClick={() => setSelectedDispute(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      {getTypeIcon(selectedDispute.type)}
                      <span className="text-sm text-gray-600 capitalize">
                        {selectedDispute.type.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedDispute.status)}`}>
                        {selectedDispute.status.replace('_', ' ')}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(selectedDispute.priority)}`}>
                        {selectedDispute.priority}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Reporter Info */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-2">Reporter</h3>
                    <div className="flex items-center space-x-3">
                      <img
                        src={selectedDispute.reporter.avatar}
                        alt={selectedDispute.reporter.nickname}
                        className="w-8 h-8 rounded-full"
                      />
                      <span className="text-sm text-gray-600">{selectedDispute.reporter.nickname}</span>
                    </div>
                  </div>

                  {/* Evidence */}
                  {selectedDispute.evidence.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 mb-3">Evidence</h3>
                      <div className="space-y-2">
                        {selectedDispute.evidence.map((evidence) => (
                          <div
                            key={evidence.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                            onClick={() => {
                              setSelectedEvidence(evidence);
                              setShowEvidenceModal(true);
                            }}
                          >
                            <div className="flex items-center space-x-3">
                              {getEvidenceIcon(evidence.type)}
                              <div>
                                <p className="text-sm font-medium text-gray-900">{evidence.filename}</p>
                                <p className="text-xs text-gray-500">{formatFileSize(evidence.size)}</p>
                              </div>
                            </div>
                            <Eye className="w-4 h-4 text-gray-400" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Admin Notes */}
                  {selectedDispute.admin_notes && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 mb-2">Admin Notes</h3>
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-gray-700">{selectedDispute.admin_notes}</p>
                      </div>
                    </div>
                  )}

                  {/* Resolution */}
                  {selectedDispute.resolution && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 mb-2">Resolution</h3>
                      <div className="p-3 bg-green-50 rounded-lg">
                        <p className="text-sm text-gray-700">{selectedDispute.resolution}</p>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="space-y-2">
                    <button className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                      <Edit className="w-4 h-4 mr-2" />
                      Update Status
                    </button>
                    <button className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Add Note
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
                <Scale className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Dispute</h3>
                <p className="text-gray-500">Choose a dispute from the list to view details and take action.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Evidence Modal */}
      <AnimatePresence>
        {showEvidenceModal && selectedEvidence && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowEvidenceModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Evidence</h2>
                  <button
                    onClick={() => setShowEvidenceModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{selectedEvidence.filename}</h3>
                  <p className="text-sm text-gray-500">
                    {formatFileSize(selectedEvidence.size)} • {new Date(selectedEvidence.uploaded_at).toLocaleString()}
                  </p>
                  {selectedEvidence.description && (
                    <p className="text-sm text-gray-600 mt-2">{selectedEvidence.description}</p>
                  )}
                </div>
                <div className="bg-gray-100 rounded-lg p-4 text-center">
                  {selectedEvidence.type === 'image' && (
                    <img
                      src={selectedEvidence.url}
                      alt={selectedEvidence.filename}
                      className="max-w-full max-h-96 mx-auto rounded"
                    />
                  )}
                  {selectedEvidence.type === 'video' && (
                    <video
                      src={selectedEvidence.url}
                      controls
                      className="max-w-full max-h-96 mx-auto rounded"
                    />
                  )}
                  {selectedEvidence.type === 'audio' && (
                    <audio
                      src={selectedEvidence.url}
                      controls
                      className="w-full"
                    />
                  )}
                  {selectedEvidence.type === 'document' && (
                    <div className="flex flex-col items-center space-y-4">
                      <FileText className="w-16 h-16 text-gray-400" />
                      <p className="text-gray-600">Document preview not available</p>
                      <a
                        href={selectedEvidence.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open Document
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DisputeResolutionSystem;
