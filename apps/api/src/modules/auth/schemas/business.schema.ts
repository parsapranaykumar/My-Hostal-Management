import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type BusinessDocument = HydratedDocument<Business>;

@Schema({ collection: 'businesses', timestamps: true })
export class Business {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  ownerUserId!: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 160 })
  businessName!: string;
}

export const BusinessSchema = SchemaFactory.createForClass(Business);
BusinessSchema.index({ ownerUserId: 1 }, { unique: true, name: 'ownerUserId_1' });
