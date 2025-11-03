import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDrag, useDrop } from 'react-dnd';
import { Save, Eye, ArrowLeft, Palette, Type, Image } from 'lucide-react';
import { HexColorPicker } from 'react-colorful';
import { templatesAPI } from '../utils/api';
import TemplateList from '../components/TemplateList';

const COMPONENT_TYPES = {
  LOGO: 'logo',
  SHOP_NAME: 'shopName',
  TABLE: 'table',
  TOTALS: 'totals',
  SIGNATURE: 'signature'
};

const DraggableComponent = ({ type, children, onDrop }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'component',
    item: { type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={drag}
      className={`p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-move ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      {children}
    </div>
  );
};

const DropZone = ({ onDrop, children }) => {
  const [{ isOver }, drop] = useDrop({
    accept: 'component',
    drop: (item) => onDrop(item.type),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div
      ref={drop}
      className={`min-h-96 border-2 border-dashed rounded-lg p-4 ${
        isOver
          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
          : 'border-gray-300 dark:border-gray-600'
      }`}
    >
      {children}
    </div>
  );
};

const TemplateDesigner = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState({
    name: '',
    design: {
      components: [],
      styles: {
        primaryColor: '#3b82f6',
        fontFamily: 'Arial',
        fontSize: '14px'
      }
    }
  });
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    if (id) {
      loadTemplate();
    }
  }, [id]);
  
  // If no ID provided and not creating new, show template list
  if (!id && window.location.pathname !== '/templates/new') {
    return <TemplateList />;
  }

  const loadTemplate = async () => {
    try {
      const response = await templatesAPI.getById(id);
      setTemplate(response.data);
    } catch (error) {
      console.error('Error loading template:', error);
    }
  };

  const handleComponentDrop = (componentType) => {
    const newComponent = {
      id: Date.now(),
      type: componentType,
      position: { x: 0, y: template.design.components.length * 100 },
      styles: {}
    };

    setTemplate(prev => ({
      ...prev,
      design: {
        ...prev.design,
        components: [...prev.design.components, newComponent]
      }
    }));
  };

  const updateStyles = (key, value) => {
    setTemplate(prev => ({
      ...prev,
      design: {
        ...prev.design,
        styles: {
          ...prev.design.styles,
          [key]: value
        }
      }
    }));
  };

  const updateComponentPosition = (componentId, x, y) => {
    setTemplate(prev => ({
      ...prev,
      design: {
        ...prev.design,
        components: prev.design.components.map(comp => 
          comp.id === componentId 
            ? { ...comp, position: { x: x - 100, y: y - 100 } }
            : comp
        )
      }
    }));
  };

  const saveTemplate = async () => {
    try {
      if (id) {
        await templatesAPI.update(id, template);
      } else {
        await templatesAPI.create(template);
      }
      navigate('/templates');
    } catch (error) {
      console.error('Error saving template:', error);
    }
  };

  const renderComponent = (component) => {
    const baseStyles = {
      position: 'absolute',
      left: component.position.x,
      top: component.position.y,
      color: template.design.styles.primaryColor,
      fontFamily: template.design.styles.fontFamily,
      fontSize: template.design.styles.fontSize
    };

    switch (component.type) {
      case COMPONENT_TYPES.LOGO:
        return (
          <div 
            key={component.id} 
            style={baseStyles} 
            className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center cursor-move border-2 border-dashed border-transparent hover:border-blue-400"
            draggable
            onDragEnd={(e) => updateComponentPosition(component.id, e.clientX, e.clientY)}
          >
            <Image className="h-8 w-8 text-gray-500" />
          </div>
        );
      case COMPONENT_TYPES.SHOP_NAME:
        return (
          <div 
            key={component.id} 
            style={baseStyles} 
            className="text-2xl font-bold cursor-move border-2 border-dashed border-transparent hover:border-blue-400 p-2"
            draggable
            onDragEnd={(e) => updateComponentPosition(component.id, e.clientX, e.clientY)}
          >
            Your Shop Name
          </div>
        );
      case COMPONENT_TYPES.TABLE:
        return (
          <div 
            key={component.id} 
            style={baseStyles} 
            className="w-full cursor-move border-2 border-dashed border-transparent hover:border-blue-400 p-2"
            draggable
            onDragEnd={(e) => updateComponentPosition(component.id, e.clientX, e.clientY)}
          >
            <table className="w-full border border-gray-300 dark:border-gray-600">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700">
                  <th className="border border-gray-300 dark:border-gray-600 p-2">Item</th>
                  <th className="border border-gray-300 dark:border-gray-600 p-2">Qty</th>
                  <th className="border border-gray-300 dark:border-gray-600 p-2">Price</th>
                  <th className="border border-gray-300 dark:border-gray-600 p-2">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-300 dark:border-gray-600 p-2">Sample Item</td>
                  <td className="border border-gray-300 dark:border-gray-600 p-2">1</td>
                  <td className="border border-gray-300 dark:border-gray-600 p-2">₹100</td>
                  <td className="border border-gray-300 dark:border-gray-600 p-2">₹100</td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      case COMPONENT_TYPES.TOTALS:
        return (
          <div 
            key={component.id} 
            style={baseStyles} 
            className="text-right cursor-move border-2 border-dashed border-transparent hover:border-blue-400 p-2"
            draggable
            onDragEnd={(e) => updateComponentPosition(component.id, e.clientX, e.clientY)}
          >
            <div>Subtotal: ₹100</div>
            <div>Tax: ₹18</div>
            <div className="font-bold">Total: ₹118</div>
          </div>
        );
      case COMPONENT_TYPES.SIGNATURE:
        return (
          <div 
            key={component.id} 
            style={baseStyles} 
            className="text-center cursor-move border-2 border-dashed border-transparent hover:border-blue-400 p-2"
            draggable
            onDragEnd={(e) => updateComponentPosition(component.id, e.clientX, e.clientY)}
          >
            <div className="border-t border-gray-300 dark:border-gray-600 w-32 mb-2"></div>
            <div>Signature</div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/templates')}
            className="btn-secondary flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {id ? 'Edit Template' : 'Create Template'}
            </h1>
            <input
              type="text"
              placeholder="Template Name"
              value={template.name}
              onChange={(e) => setTemplate(prev => ({ ...prev, name: e.target.value }))}
              className="input mt-2 max-w-xs"
            />
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Eye className="h-4 w-4" />
            <span>{previewMode ? 'Edit' : 'Preview'}</span>
          </button>
          <button
            onClick={saveTemplate}
            className="btn-primary flex items-center space-x-2"
          >
            <Save className="h-4 w-4" />
            <span>Save Template</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Components Panel */}
        {!previewMode && (
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Components</h3>
            <div className="space-y-3">
              <DraggableComponent type={COMPONENT_TYPES.LOGO}>
                <div className="flex items-center space-x-2">
                  <Image className="h-5 w-5" />
                  <span>Logo</span>
                </div>
              </DraggableComponent>
              
              <DraggableComponent type={COMPONENT_TYPES.SHOP_NAME}>
                <div className="flex items-center space-x-2">
                  <Type className="h-5 w-5" />
                  <span>Shop Name</span>
                </div>
              </DraggableComponent>
              
              <DraggableComponent type={COMPONENT_TYPES.TABLE}>
                <div className="flex items-center space-x-2">
                  <div className="h-5 w-5 border border-gray-400"></div>
                  <span>Items Table</span>
                </div>
              </DraggableComponent>
              
              <DraggableComponent type={COMPONENT_TYPES.TOTALS}>
                <div className="flex items-center space-x-2">
                  <span className="h-5 w-5 text-center">₹</span>
                  <span>Totals</span>
                </div>
              </DraggableComponent>
              
              <DraggableComponent type={COMPONENT_TYPES.SIGNATURE}>
                <div className="flex items-center space-x-2">
                  <div className="h-5 w-5 border-b border-gray-400"></div>
                  <span>Signature</span>
                </div>
              </DraggableComponent>
            </div>
          </div>
        )}

        {/* Style Panel */}
        {!previewMode && (
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Styles</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Primary Color
                </label>
                <div className="relative">
                  <button
                    onClick={() => setShowColorPicker(!showColorPicker)}
                    className="w-full h-10 rounded border border-gray-300 dark:border-gray-600 flex items-center space-x-2 px-3"
                    style={{ backgroundColor: template.design.styles.primaryColor }}
                  >
                    <Palette className="h-4 w-4 text-white" />
                    <span className="text-white">{template.design.styles.primaryColor}</span>
                  </button>
                  {showColorPicker && (
                    <div className="absolute top-12 left-0 z-10 bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                      <HexColorPicker
                        color={template.design.styles.primaryColor}
                        onChange={(color) => updateStyles('primaryColor', color)}
                      />
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Font Family
                </label>
                <select
                  value={template.design.styles.fontFamily}
                  onChange={(e) => updateStyles('fontFamily', e.target.value)}
                  className="input"
                >
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Helvetica">Helvetica</option>
                  <option value="Georgia">Georgia</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Font Size
                </label>
                <select
                  value={template.design.styles.fontSize}
                  onChange={(e) => updateStyles('fontSize', e.target.value)}
                  className="input"
                >
                  <option value="12px">12px</option>
                  <option value="14px">14px</option>
                  <option value="16px">16px</option>
                  <option value="18px">18px</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Canvas */}
        <div className={`${previewMode ? 'col-span-1 lg:col-span-4' : 'col-span-1 lg:col-span-2'}`}>
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Template Canvas</h3>
            <DropZone onDrop={handleComponentDrop}>
              <div className="relative min-h-96 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded">
                {template.design.components.map(renderComponent)}
                {template.design.components.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-500 dark:text-gray-400">
                    Drag components here to build your template
                  </div>
                )}
              </div>
            </DropZone>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateDesigner;