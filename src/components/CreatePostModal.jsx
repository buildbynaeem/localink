import { useState, useRef } from "react";
import {
  X,
  Camera,
  MapPin,
  Hash,
  AlertTriangle,
  HelpCircle,
  Calendar,
  MessageCircle,
  Upload,
  Smile,
  Globe,
  Users,
  Lock,
  Image as ImageIcon,
  Type,
  Send,
  Bell
} from "lucide-react";

export default function CreatePostModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    content: "",
    images: [],
    location: "",
    postType: "general",
    hashtags: [],
    privacy: "public"
  });
  const [newHashtag, setNewHashtag] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const postTypes = [
    { id: "general", label: "General Discussion", icon: MessageCircle, color: "text-blue-500" },
    { id: "complaint", label: "Report Issue", icon: AlertTriangle, color: "text-red-500" },
    // Removed service-request post type to delete service button from post only
    { id: "community-event", label: "Create Event", icon: Calendar, color: "text-green-500" },
    { id: "appreciation", label: "Community Post", icon: Smile, color: "text-purple-500" },
    { id: "local-alert", label: "Local Alerts", icon: Bell, color: "text-yellow-500" }
  ];

  const privacyOptions = [
    { id: "public", label: "Public", icon: Globe, description: "Everyone can see this post" },
    { id: "community", label: "Community", icon: Users, description: "Only your community members" },
    { id: "private", label: "Private", icon: Lock, description: "Only you can see this post" }
  ];

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setFormData(prev => ({
            ...prev,
            images: [...prev.images, {
              id: Date.now() + Math.random(),
              url: event.target.result,
              file: file
            }]
          }));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeImage = (imageId) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter(img => img.id !== imageId)
    }));
  };

  // Auto-detect hashtags from content
  const extractHashtagsFromContent = (content) => {
    const hashtagRegex = /#(\w+)/g;
    const matches = content.match(hashtagRegex);
    return matches ? matches.map(tag => tag.substring(1)) : [];
  };

  const handleContentChange = (e) => {
    const content = e.target.value;
    setFormData(prev => ({ ...prev, content }));
    
    // Auto-extract hashtags from content
    const extractedHashtags = extractHashtagsFromContent(content);
    const uniqueHashtags = [...new Set([...formData.hashtags, ...extractedHashtags])];
    
    if (uniqueHashtags.length !== formData.hashtags.length) {
      setFormData(prev => ({
        ...prev,
        hashtags: uniqueHashtags
      }));
    }
  };

  const addHashtag = () => {
    if (newHashtag.trim() && !formData.hashtags.includes(newHashtag.trim())) {
      setFormData(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, newHashtag.trim()]
      }));
      setNewHashtag("");
    }
  };

  const removeHashtag = (hashtag) => {
    setFormData(prev => ({
      ...prev,
      hashtags: prev.hashtags.filter(tag => tag !== hashtag)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.content.trim()) {
      alert('Please enter some content for your post');
      return;
    }

    setIsSubmitting(true);
    try {
      const postData = {
        content: formData.content,
        post_type: formData.postType,
        location: formData.location ? `POINT(${formData.location.lng} ${formData.location.lat})` : null,
        address: formData.location?.address || null,
        hashtags: formData.hashtags.length > 0 ? formData.hashtags : null,
        privacy_level: formData.privacy,
        title: formData.content.substring(0, 100), // Use first 100 chars as title
        image_urls: formData.images.map(img => img.url) // Add image URLs to post data
      };

      console.log('Creating post:', postData);
      
      // Call the parent component's submit handler
      await onSubmit(postData);
      
      // Reset form
      setFormData({
        content: "",
        images: [],
        location: "",
        postType: "general",
        hashtags: [],
        privacy: "public"
      });
      onClose();
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedPostType = postTypes.find(type => type.id === formData.postType);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-background-card rounded-xl border border-border w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            {selectedPostType && (
              <div className={`p-2 rounded-lg bg-background ${selectedPostType.color}`}>
                <selectedPostType.icon size={20} />
              </div>
            )}
            <div>
              <h2 className="text-xl font-semibold text-text-primary">Create Post</h2>
              <p className="text-sm text-text-secondary">{selectedPostType?.label}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background rounded-full transition-all duration-150"
          >
            <X size={20} className="text-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Post Type Selection */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-3">Post Type</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {postTypes.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, postType: type.id }))}
                  className={`p-3 rounded-lg border transition-all duration-150 ${
                    formData.postType === type.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-text-secondary"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <type.icon size={16} className={type.color} />
                    <span className="text-sm font-medium text-text-primary">{type.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              What's happening in your neighborhood?
            </label>
            <textarea
              value={formData.content}
              onChange={handleContentChange}
              placeholder="Share your thoughts, report an issue, or ask for help... (Use #hashtag to tag your post)"
              className="w-full h-32 p-4 border border-border rounded-lg bg-background resize-none text-text-primary placeholder-text-secondary focus:border-primary outline-none transition-all duration-150"
              required
            />
            <div className="text-right text-sm text-text-secondary mt-1">
              {formData.content.length}/500
            </div>
          </div>

          {/* Images */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Images</label>
            <div className="space-y-3">
              {formData.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {formData.images.map((image) => (
                    <div key={image.id} className="relative group">
                      <img
                        src={image.url}
                        alt="Upload preview"
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-4 border-2 border-dashed border-border rounded-lg hover:border-primary transition-all duration-150 flex items-center justify-center gap-2 text-text-secondary hover:text-primary"
              >
                <Upload size={20} />
                <span>Upload Images</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Location</label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" />
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                placeholder="Add location (optional)"
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background text-text-primary placeholder-text-secondary focus:border-primary outline-none transition-all duration-150"
              />
            </div>
          </div>

          {/* Hashtags */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Hashtags</label>
            <div className="space-y-3">
              {formData.hashtags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.hashtags.map((hashtag) => (
                    <span
                      key={hashtag}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      #{hashtag}
                      <button
                        type="button"
                        onClick={() => removeHashtag(hashtag)}
                        className="hover:text-red-500 transition-colors duration-150"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Hash size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" />
                  <input
                    type="text"
                    value={newHashtag}
                    onChange={(e) => setNewHashtag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHashtag())}
                    placeholder="Add hashtag"
                    className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-text-primary placeholder-text-secondary focus:border-primary outline-none transition-all duration-150"
                  />
                </div>
                <button
                  type="button"
                  onClick={addHashtag}
                  className="px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-all duration-150"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Privacy */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-3">Privacy</label>
            <div className="space-y-2">
              {privacyOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, privacy: option.id }))}
                  className={`w-full p-3 rounded-lg border text-left transition-all duration-150 ${
                    formData.privacy === option.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-text-secondary"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <option.icon size={16} className="text-text-secondary" />
                    <div>
                      <div className="font-medium text-text-primary">{option.label}</div>
                      <div className="text-sm text-text-secondary">{option.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-border rounded-lg text-text-secondary hover:bg-background transition-all duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!formData.content.trim() || isSubmitting}
              className="flex-1 py-3 px-4 bg-primary text-white rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Send size={16} />
                  Publish Post
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}