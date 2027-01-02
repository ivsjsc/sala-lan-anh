import {properties} from './core.mjs';
export const registryFor=origin=>Object.fromEntries(properties.map(p=>[p,{synthetic:true,origin,localRoomIds:['qa-local-room'],localRateIds:['qa-local-rate','qa-local-rate-2'],endpointId:'QA-MOCK',tenantId:'qa-tenant-'+p,clientId:'qa-client-'+p,externalPropertyId:'qa-property-'+p,credentialRef:'qa-ref-'+p}]));
export const secretFor=p=>p.padStart(64,'0');
export const resolveSecret=({propertyId,credentialRef,clientId,tenantId,scope})=>{
 if(credentialRef!=='qa-ref-'+propertyId||clientId!=='qa-client-'+propertyId||tenantId!=='qa-tenant-'+propertyId||!['catalog.read','availability.read'].includes(scope))throw Error('denied');return secretFor(propertyId);
};
export const fixture=(p,path)=>{const property={propertyId:'qa-property-'+p,tenantId:'qa-tenant-'+p,currency:'VND',timezone:'Asia/Ho_Chi_Minh',propertyCode:'QA-'+p,name:'QA Hotel '+p,serverTimeUtc:new Date().toISOString(),propertyLocalDate:'2027-02-15',status:'ACTIVE',version:1,capabilities:{}};const roomTypeId='qa-room-'+p,ratePlanId='qa-rate-'+p;
 if(path==='/api/v1/properties')return {properties:[property]};
 if(path.endsWith('/catalog'))return {property,version:1,inventoryPools:[{roomTypeId,code:'QA-VIP',basePriceVnd:123456,totalUnits:2,status:'ACTIVE'}],ratePlans:[{ratePlanId,code:'QA-STANDARD',status:'ACTIVE',billingBasis:'Nightly',applicableRoomTypeIds:[roomTypeId],modifierType:'Percent',modifierValue:0}],policies:{taxIncluded:true}};
 if(path.includes('/availability'))return {propertyId:property.propertyId,timezone:property.timezone,interval:{from:'2027-02-15',to:'2027-02-16',semantics:'[from,to)'},pagination:{hasMore:false},asOf:new Date().toISOString(),revision:1,items:[{date:'2027-02-15',asOf:new Date().toISOString(),revision:1,currency:'VND',roomTypeId,ratePlanId,pricingBasis:'PER_NIGHT',taxIncluded:true,availableUnits:0,availabilityStatus:'STOP_SELL',baseAmountVnd:123456,taxAmountVnd:0,feeAmountVnd:0,totalAmountVnd:123456,restrictions:{stopSell:true}}]};
 throw Error('unexpected route');
};
export const settingsFor=(p,registry)=>{const {synthetic,origin,endpointId,localRoomIds,localRateIds,...refs}=registry[p];return {provider:'hotelcare',mode:'test',endpoint:endpointId,...refs,timezone:'Asia/Ho_Chi_Minh',priceMode:'after-tax',roomMappings:[{localId:'qa-local-room',externalId:'qa-room-'+p}],rateMappings:[{localId:'qa-local-rate',externalId:'qa-rate-'+p}]};};
