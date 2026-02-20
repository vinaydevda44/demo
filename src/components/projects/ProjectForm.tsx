'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { CreateProjectInput } from '@/types';

interface ProjectFormProps {
  onDataChange?: (data: Partial<CreateProjectInput>) => void;
}

export default function ProjectForm({ onDataChange }: ProjectFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<CreateProjectInput>({
    defaultValues: {
      plotSize: 1000,
      floors: 1,
      materialType: 'standard',
    },
  });

  const watchedFields = watch();

  // Notify parent component of data changes for live cost calculation
  const handleFieldChange = (field: keyof CreateProjectInput, value: any) => {
    setValue(field, value);
    if (onDataChange) {
      onDataChange({ ...watchedFields, [field]: value });
    }
  };

  const onSubmit = async (data: CreateProjectInput) => {
    setLoading(true);

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'Failed to create project');
        return;
      }

      toast.success('Project created successfully!');
      router.push(`/projects/${result.project._id}`);
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Project Name *</Label>
        <Input
          id="name"
          placeholder="Green Valley Residential Complex"
          {...register('name', { required: 'Project name is required' })}
          onChange={(e) => handleFieldChange('name', e.target.value)}
          disabled={loading}
        />
        {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location *</Label>
        <Input
          id="location"
          placeholder="Mumbai, Maharashtra"
          {...register('location', { required: 'Location is required' })}
          onChange={(e) => handleFieldChange('location', e.target.value)}
          disabled={loading}
        />
        {errors.location && <p className="text-sm text-red-600">{errors.location.message}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="plotSize">Plot Size (sq ft) *</Label>
          <Input
            id="plotSize"
            type="number"
            min="1"
            placeholder="1000"
            {...register('plotSize', {
              required: 'Plot size is required',
              min: { value: 1, message: 'Plot size must be greater than 0' }
            })}
            onChange={(e) => handleFieldChange('plotSize', parseInt(e.target.value) || 0)}
            disabled={loading}
          />
          {errors.plotSize && <p className="text-sm text-red-600">{errors.plotSize.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="floors">Number of Floors *</Label>
          <Input
            id="floors"
            type="number"
            min="1"
            max="10"
            placeholder="2"
            {...register('floors', {
              required: 'Number of floors is required',
              min: { value: 1, message: 'At least 1 floor required' },
              max: { value: 10, message: 'Maximum 10 floors allowed' }
            })}
            onChange={(e) => handleFieldChange('floors', parseInt(e.target.value) || 1)}
            disabled={loading}
          />
          {errors.floors && <p className="text-sm text-red-600">{errors.floors.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="materialType">Material Type *</Label>
        <Select
          defaultValue="standard"
          onValueChange={(value) => handleFieldChange('materialType', value)}
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select material type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="basic">Basic (₹1,000/sq ft)</SelectItem>
            <SelectItem value="standard">Standard (₹1,600/sq ft)</SelectItem>
            <SelectItem value="premium">Premium (₹2,200/sq ft)</SelectItem>
          </SelectContent>
        </Select>
        {errors.materialType && <p className="text-sm text-red-600">{errors.materialType.message}</p>}
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Creating Project...' : 'Create Project'}
      </Button>
    </form>
  );
}
