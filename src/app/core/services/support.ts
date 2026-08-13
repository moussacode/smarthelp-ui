import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


interface TaskResponse {
  task_id: string;
}


@Injectable({
  providedIn: 'root',
})
export class SupportService {


  private apiUrl = 'http://localhost:8000';

  constructor(private http: HttpClient) {}


  sendTicket(
    description: string,
    audio?: File,
    image?: File
  ): Observable<TaskResponse> {


    const formData = new FormData();


    formData.append(
      'description',
      description
    );


    if(audio){
      formData.append(
        'audio',
        audio
      );
    }


    if(image){
      formData.append(
        'image',
        image
      );
    }


    return this.http.post<TaskResponse>(
      `${this.apiUrl}/support-ticket`,
      formData
    );

  }



  streamTask(
    taskId:string,
    callback:(data:any)=>void
  ){


    const eventSource = new EventSource(
      `${this.apiUrl}/task-stream/${taskId}`
    );


    eventSource.onmessage = (event)=>{


      const data = JSON.parse(
        event.data
      );


      callback(data);


      if(
        data.status === "SUCCESS" ||
        data.status === "FAILURE"
      ){

        eventSource.close();

      }

    };


    eventSource.onerror = (error)=>{

      console.error(
        "Erreur SSE",
        error
      );

      eventSource.close();

    };

  }

}