import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  constructor(private storage: Storage) {
   }


  async store(key: string, value: any) {
    return await this.storage?.set(key, value);
  }

  get = async (key:string) =>{
    return new Promise(resolve =>{
      this.storage.get(key).then((value)=>{
        if(value == null){
          resolve(null);
        } else{
          resolve(value);
        }
      })
    })
  }

   removeItem = async(key:string)=>{
    await this.storage.remove(key);
  }

   clear = async()=>{
    await this.storage.clear();
  }
}
