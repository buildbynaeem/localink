// 'use client';

// import { useState, useEffect } from "react";
// import { useParams } from "react-router";
// import Sidebar from "../../../components/Sidebar";
// import Header from "../../../components/Header";
// import {
//   ArrowLeft,
//   Heart,
//   Share2,
//   MapPin,
//   Clock,
//   Shield,
//   MessageCircle,
//   Phone,
//   Star,
//   ChevronLeft,
//   ChevronRight,
//   Flag,
//   User,
//   Calendar,
//   Package,
//   Truck,
//   CreditCard,
//   DollarSign,
//   CheckCircle,
//   AlertTriangle,
// } from "lucide-react";

// export default function ProductDetailPage() {
//   const params = useParams();
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [currentImageIndex, setCurrentImageIndex] = useState(0);
//   const [isFavorited, setIsFavorited] = useState(false);
//   const [showContactInfo, setShowContactInfo] = useState(false);
//   const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");

//   // Mock product data - in real app, fetch based on params.id
//   const product = {
//     id: params.id,
//     title: "iPhone 14 Pro Max - Space Black 256GB",
//     description: "Excellent condition iPhone 14 Pro Max in Space Black. Used for only 6 months with screen protector and case from day one. No scratches, dents, or damage. Battery health at 98%. Includes original box, charger, and unused EarPods. Reason for selling: upgrading to iPhone 15 Pro Max.",
//     price: 85000,
//     originalPrice: 129900,
//     condition: "Like New",
//     category: "Electronics",
//     location: "Koramangala, Bangalore",
//     postedDate: "2024-01-15",
//     views: 234,
//     negotiable: true,
//     tags: ["iPhone", "Apple", "Smartphone", "256GB"],
//     images: [
//       "/api/placeholder/600/400",
//       "/api/placeholder/600/400",
//       "/api/placeholder/600/400",
//       "/api/placeholder/600/400",
//     ],
//     seller: {
//       id: "seller123",
//       name: "Rahul Sharma",
//       avatar: "/api/placeholder/40/40",
//       rating: 4.8,
//       reviewCount: 23,
//       joinDate: "2022-03-15",
//       responseTime: "Usually responds within 2 hours",
//       verified: true,
//       totalListings: 12,
//       completedSales: 8,
//     },
//     specifications: [
//       { label: "Brand", value: "Apple" },
//       { label: "Model", value: "iPhone 14 Pro Max" },
//       { label: "Storage", value: "256GB" },
//       { label: "Color", value: "Space Black" },
//       { label: "Battery Health", value: "98%" },
//       { label: "Warranty", value: "No warranty" },
//     ],
//     deliveryOptions: [
//       { type: "pickup", label: "Pickup from seller", price: 0, time: "Immediate" },
//       { type: "delivery", label: "Home delivery", price: 50, time: "1-2 days" },
//     ],
//     paymentMethods: [
//       { id: "cash", label: "Cash on Delivery/Pickup", icon: DollarSign },
//       { id: "upi", label: "UPI Payment", icon: CreditCard },
//       { id: "bank", label: "Bank Transfer", icon: CreditCard },
//     ],
//   };

//   const nextImage = () => {
//     setCurrentImageIndex((prev) => 
//       prev === product.images.length - 1 ? 0 : prev + 1
//     );
//   };

//   const prevImage = () => {
//     setCurrentImageIndex((prev) => 
//       prev === 0 ? product.images.length - 1 : prev - 1
//     );
//   };

//   const handleContactSeller = () => {
//     setShowContactInfo(true);
//   };

//   const handleBuyNow = () => {
//     // Handle purchase flow
//     console.log("Initiating purchase for product:", product.id);
//   };

//   const formatDate = (dateString: string) => {
//     return new Date(dateString).toLocaleDateString('en-IN', {
//       year: 'numeric',
//       month: 'long',
//       day: 'numeric'
//     });
//   };

//   const calculateSavings = () => {
//     return product.originalPrice - product.price;
//   };

//   const calculateSavingsPercentage = () => {
//     return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
//   };

//   return (
//     <div className="flex h-screen bg-background">
//       <Sidebar onClose={() => setSidebarOpen(false)} />
      
//       <div className="flex-1 flex flex-col overflow-hidden">
//         <Header onMenuClick={() => setSidebarOpen(true)} />
        
//         <main className="flex-1 overflow-y-auto bg-background">
//           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
//             {/* Back Button */}
//             <button
//               onClick={() => window.history.back()}
//               className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-6 transition-colors"
//             >
//               <ArrowLeft size={20} />
//               Back to Products
//             </button>

//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//               {/* Left Column - Images */}
//               <div className="lg:col-span-2">
//                 <div className="bg-background-card rounded-xl border border-border overflow-hidden">
//                   {/* Main Image */}
//                   <div className="relative aspect-square bg-background">
//                     <img
//                       src={product.images[currentImageIndex]}
//                       alt={product.title}
//                       className="w-full h-full object-cover"
//                     />
                    
//                     {/* Image Navigation */}
//                     {product.images.length > 1 && (
//                       <>
//                         <button
//                           onClick={prevImage}
//                           className="absolute left-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
//                         >
//                           <ChevronLeft size={20} />
//                         </button>
//                         <button
//                           onClick={nextImage}
//                           className="absolute right-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
//                         >
//                           <ChevronRight size={20} />
//                         </button>
//                       </>
//                     )}

//                     {/* Image Counter */}
//                     <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
//                       {currentImageIndex + 1} / {product.images.length}
//                     </div>

//                     {/* Action Buttons */}
//                     <div className="absolute top-4 right-4 flex gap-2">
//                       <button
//                         onClick={() => setIsFavorited(!isFavorited)}
//                         className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
//                           isFavorited
//                             ? "bg-error text-white"
//                             : "bg-black/50 text-white hover:bg-black/70"
//                         }`}
//                       >
//                         <Heart size={20} fill={isFavorited ? "currentColor" : "none"} />
//                       </button>
//                       <button className="w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors">
//                         <Share2 size={20} />
//                       </button>
//                       <button className="w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors">
//                         <Flag size={20} />
//                       </button>
//                     </div>
//                   </div>

//                   {/* Thumbnail Images */}
//                   {product.images.length > 1 && (
//                     <div className="p-4 border-t border-border">
//                       <div className="flex gap-2 overflow-x-auto">
//                         {product.images.map((image, index) => (
//                           <button
//                             key={index}
//                             onClick={() => setCurrentImageIndex(index)}
//                             className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
//                               index === currentImageIndex
//                                 ? "border-primary"
//                                 : "border-border hover:border-primary/50"
//                             }`}
//                           >
//                             <img
//                               src={image}
//                               alt={`${product.title} ${index + 1}`}
//                               className="w-full h-full object-cover"
//                             />
//                           </button>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* Product Details */}
//                 <div className="bg-background-card rounded-xl border border-border p-6 mt-6">
//                   <h2 className="text-xl font-semibold text-text-primary mb-4">Product Details</h2>
                  
//                   <div className="prose prose-sm max-w-none text-text-secondary">
//                     <p>{product.description}</p>
//                   </div>

//                   {/* Specifications */}
//                   <div className="mt-6">
//                     <h3 className="text-lg font-medium text-text-primary mb-3">Specifications</h3>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                       {product.specifications.map((spec, index) => (
//                         <div key={index} className="flex justify-between py-2 border-b border-border last:border-b-0">
//                           <span className="text-text-secondary">{spec.label}</span>
//                           <span className="text-text-primary font-medium">{spec.value}</span>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   {/* Tags */}
//                   <div className="mt-6">
//                     <h3 className="text-lg font-medium text-text-primary mb-3">Tags</h3>
//                     <div className="flex flex-wrap gap-2">
//                       {product.tags.map((tag) => (
//                         <span
//                           key={tag}
//                           className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
//                         >
//                           {tag}
//                         </span>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Right Column - Purchase Info */}
//               <div className="space-y-6">
//                 {/* Price & Basic Info */}
//                 <div className="bg-background-card rounded-xl border border-border p-6">
//                   <div className="flex items-start justify-between mb-4">
//                     <div>
//                       <h1 className="text-2xl font-bold text-text-primary mb-2">{product.title}</h1>
//                       <div className="flex items-center gap-4 text-sm text-text-secondary">
//                         <span className="flex items-center gap-1">
//                           <MapPin size={16} />
//                           {product.location}
//                         </span>
//                         <span className="flex items-center gap-1">
//                           <Clock size={16} />
//                           {formatDate(product.postedDate)}
//                         </span>
//                       </div>
//                     </div>
//                     <div className="text-right">
//                       <div className="text-sm text-text-secondary">{product.views} views</div>
//                     </div>
//                   </div>

//                   <div className="mb-6">
//                     <div className="flex items-baseline gap-3 mb-2">
//                       <span className="text-3xl font-bold text-text-primary">₹{product.price.toLocaleString()}</span>
//                       {product.originalPrice && (
//                         <span className="text-lg text-text-secondary line-through">₹{product.originalPrice.toLocaleString()}</span>
//                       )}
//                     </div>
                    
//                     {product.originalPrice && (
//                       <div className="flex items-center gap-2">
//                         <span className="bg-success/10 text-success px-2 py-1 rounded text-sm font-medium">
//                           Save ₹{calculateSavings().toLocaleString()} ({calculateSavingsPercentage()}% off)
//                         </span>
//                       </div>
//                     )}

//                     <div className="flex items-center gap-4 mt-3">
//                       <span className="flex items-center gap-1 text-sm">
//                         <Package size={16} className="text-text-secondary" />
//                         <span className="text-text-secondary">Condition:</span>
//                         <span className="text-text-primary font-medium">{product.condition}</span>
//                       </span>
//                       {product.negotiable && (
//                         <span className="bg-primary/10 text-primary px-2 py-1 rounded text-sm">
//                           Negotiable
//                         </span>
//                       )}
//                     </div>
//                   </div>

//                   {/* Delivery Options */}
//                   <div className="mb-6">
//                     <h3 className="font-medium text-text-primary mb-3">Delivery Options</h3>
//                     <div className="space-y-2">
//                       {product.deliveryOptions.map((option) => (
//                         <div key={option.type} className="flex items-center justify-between p-3 border border-border rounded-lg">
//                           <div className="flex items-center gap-2">
//                             <Truck size={16} className="text-text-secondary" />
//                             <span className="text-text-primary">{option.label}</span>
//                           </div>
//                           <div className="text-right">
//                             <div className="text-text-primary font-medium">
//                               {option.price === 0 ? "Free" : `₹${option.price}`}
//                             </div>
//                             <div className="text-sm text-text-secondary">{option.time}</div>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   {/* Payment Methods */}
//                   <div className="mb-6">
//                     <h3 className="font-medium text-text-primary mb-3">Payment Methods</h3>
//                     <div className="space-y-2">
//                       {product.paymentMethods.map((method) => {
//                         const Icon = method.icon;
//                         return (
//                           <label key={method.id} className="flex items-center gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-background transition-colors">
//                             <input
//                               type="radio"
//                               name="paymentMethod"
//                               value={method.id}
//                               checked={selectedPaymentMethod === method.id}
//                               onChange={(e) => setSelectedPaymentMethod(e.target.value)}
//                               className="text-primary"
//                             />
//                             <Icon size={16} className="text-text-secondary" />
//                             <span className="text-text-primary">{method.label}</span>
//                           </label>
//                         );
//                       })}
//                     </div>
//                   </div>

//                   {/* Action Buttons */}
//                   <div className="space-y-3">
//                     <button
//                       onClick={handleBuyNow}
//                       className="w-full bg-primary text-white py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
//                     >
//                       Buy Now
//                     </button>
//                     <button
//                       onClick={handleContactSeller}
//                       className="w-full bg-background border border-border text-text-primary py-3 rounded-lg font-medium hover:bg-background-card transition-colors flex items-center justify-center gap-2"
//                     >
//                       <MessageCircle size={20} />
//                       Contact Seller
//                     </button>
//                   </div>
//                 </div>

//                 {/* Seller Info */}
//                 <div className="bg-background-card rounded-xl border border-border p-6">
//                   <h3 className="font-semibold text-text-primary mb-4">Seller Information</h3>
                  
//                   <div className="flex items-start gap-4 mb-4">
//                     <img
//                       src={product.seller.avatar}
//                       alt={product.seller.name}
//                       className="w-12 h-12 rounded-full"
//                     />
//                     <div className="flex-1">
//                       <div className="flex items-center gap-2 mb-1">
//                         <h4 className="font-medium text-text-primary">{product.seller.name}</h4>
//                         {product.seller.verified && (
//                           <CheckCircle size={16} className="text-success" />
//                         )}
//                       </div>
//                       <div className="flex items-center gap-1 mb-2">
//                         <Star size={14} className="text-warning fill-current" />
//                         <span className="text-sm text-text-primary">{product.seller.rating}</span>
//                         <span className="text-sm text-text-secondary">({product.seller.reviewCount} reviews)</span>
//                       </div>
//                       <p className="text-sm text-text-secondary">{product.seller.responseTime}</p>
//                     </div>
//                   </div>

//                   <div className="grid grid-cols-2 gap-4 text-sm">
//                     <div>
//                       <span className="text-text-secondary">Member since</span>
//                       <div className="text-text-primary font-medium">{formatDate(product.seller.joinDate)}</div>
//                     </div>
//                     <div>
//                       <span className="text-text-secondary">Total listings</span>
//                       <div className="text-text-primary font-medium">{product.seller.totalListings}</div>
//                     </div>
//                     <div>
//                       <span className="text-text-secondary">Completed sales</span>
//                       <div className="text-text-primary font-medium">{product.seller.completedSales}</div>
//                     </div>
//                     <div>
//                       <span className="text-text-secondary">Success rate</span>
//                       <div className="text-text-primary font-medium">
//                         {Math.round((product.seller.completedSales / product.seller.totalListings) * 100)}%
//                       </div>
//                     </div>
//                   </div>

//                   <button className="w-full mt-4 bg-background border border-border text-text-primary py-2 rounded-lg text-sm hover:bg-background-card transition-colors">
//                     View Seller Profile
//                   </button>
//                 </div>

//                 {/* Safety Tips */}
//                 <div className="bg-background-card rounded-xl border border-border p-6">
//                   <div className="flex items-center gap-2 mb-3">
//                     <Shield size={20} className="text-primary" />
//                     <h3 className="font-semibold text-text-primary">Safety Tips</h3>
//                   </div>
//                   <ul className="space-y-2 text-sm text-text-secondary">
//                     <li className="flex items-start gap-2">
//                       <CheckCircle size={16} className="text-success mt-0.5 flex-shrink-0" />
//                       Meet in a public place for pickup
//                     </li>
//                     <li className="flex items-start gap-2">
//                       <CheckCircle size={16} className="text-success mt-0.5 flex-shrink-0" />
//                       Inspect the item before payment
//                     </li>
//                     <li className="flex items-start gap-2">
//                       <AlertTriangle size={16} className="text-warning mt-0.5 flex-shrink-0" />
//                       Never share personal financial information
//                     </li>
//                     <li className="flex items-start gap-2">
//                       <AlertTriangle size={16} className="text-warning mt-0.5 flex-shrink-0" />
//                       Report suspicious activity
//                     </li>
//                   </ul>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </main>
//       </div>

//       {/* Contact Modal */}
//       {showContactInfo && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-background-card rounded-xl border border-border p-6 max-w-md w-full">
//             <h3 className="text-lg font-semibold text-text-primary mb-4">Contact Seller</h3>
//             <div className="space-y-4">
//               <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
//                 <MessageCircle size={20} className="text-primary" />
//                 <div>
//                   <div className="text-text-primary font-medium">Send Message</div>
//                   <div className="text-sm text-text-secondary">Chat with the seller</div>
//                 </div>
//               </div>
//               <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
//                 <Phone size={20} className="text-primary" />
//                 <div>
//                   <div className="text-text-primary font-medium">Call Seller</div>
//                   <div className="text-sm text-text-secondary">+91 98765 43210</div>
//                 </div>
//               </div>
//             </div>
//             <div className="flex gap-3 mt-6">
//               <button
//                 onClick={() => setShowContactInfo(false)}
//                 className="flex-1 bg-background border border-border text-text-primary py-2 rounded-lg hover:bg-background-card transition-colors"
//               >
//                 Cancel
//               </button>
//               <button className="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-primary/90 transition-colors">
//                 Start Chat
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }