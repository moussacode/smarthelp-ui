import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule }  from '@angular/forms';
import { SupportService } from '../../core/services/support';
import { ViewChild, ElementRef } from '@angular/core';



@Component({
  selector: 'app-support-ticket',
  imports: [FormsModule, CommonModule],
  templateUrl: './support-ticket.html',
  styleUrl: './support-ticket.css',
})
export class SupportTicket {

  mediaRecorder?: MediaRecorder;
  audioChunks: Blob[] = [];
  isRecording = signal(false);

  audioPreview = signal<string | null>(null);
  stream?: MediaStream;

  description = '';
  audio?: File;
  image?: File;
@ViewChild('audioInput') audioInput!: ElementRef;
@ViewChild('imageInput') imageInput!: ElementRef;
  response = signal<any>(null);
  loading = signal(false);
  errorMessage = signal('');
  status = signal('');

  constructor(private supportService: SupportService) {}

  onAudioSelected(event: any) {
    

  const selectedAudio = event.target.files[0];

  if (!selectedAudio) {
    return;
  }

  if (this.audio) {

    const replace = confirm(
      "Un audio existe déjà. Voulez-vous le remplacer ?"
    );

    if (!replace) {
      event.target.value = '';
      return;
    }
  }

  this.audio = selectedAudio;
  this.audio = selectedAudio;
this.audioPreview.set(URL.createObjectURL(selectedAudio));
}

 deleteAudioSelected() {
  if (this.audioPreview()) {
    URL.revokeObjectURL(this.audioPreview()!);
  }

  this.audio = undefined;
  this.audioPreview.set(null);
  this.audioInput.nativeElement.value = '';
}

deleteImageSelected() {
  this.image = undefined;
  this.imageInput.nativeElement.value = '';
}

  onImageSelected(event: any) {
    this.image = event.target.files[0];
  }

startRecording() {
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then((stream) => {

      this.stream = stream;

      this.mediaRecorder = new MediaRecorder(stream);

      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.start();


      this.isRecording.set(true);
      

    });
}

stopRecording() {

  if (!this.mediaRecorder) {
    return;
  }

  this.mediaRecorder.stop();
  this.stream?.getTracks().forEach(track => track.stop());

  this.mediaRecorder.onstop = () => {

    const audioBlob = new Blob(
      this.audioChunks,
      { type: 'audio/webm' }
    );

    const recordedFile = new File(
      [audioBlob],
      'recording.webm',
      {
        type: 'audio/webm'
      }
    );

    if (this.audio) {

      const replace = confirm(
        "Un audio existe déjà. Voulez-vous le remplacer ?"
      );

      if (!replace) {
        return;
      }

    }

    this.audio = recordedFile;
    this.audio = recordedFile;
this.audioPreview.set(URL.createObjectURL(recordedFile));

    this.isRecording.set(false);
  };
}

 submitTicket() {

  this.errorMessage.set('');
  this.loading.set(true);
  this.response.set(null);
  this.status.set('Lancement de l’analyse...');


  this.supportService
    .sendTicket(
      this.description,
      this.audio,
      this.image
    )
    .subscribe({

      next: (data) => {


        const taskId = data.task_id;


        console.log(
          "Task créée :",
          taskId
        );


        this.status.set(
          "Analyse en cours..."
        );


        this.supportService
          .streamTask(
            taskId,
            (result)=>{


              console.log(
                "SSE :",
                result
              );


              this.status.set(
                result.status
              );


              if(result.status === "SUCCESS"){


                this.response.set(
                  result.result
                );


                this.loading.set(false);

              }


              if(result.status === "FAILURE"){

                this.errorMessage.set(
                  "Erreur pendant l'analyse"
                );

                this.loading.set(false);

              }


            }
          );


      },


      error:(err)=>{


        console.error(
          err
        );


        this.errorMessage.set(
          "Impossible de lancer l'analyse"
        );


        this.loading.set(false);

      }


    });

}
  statusClass(status: string): string {
    const normalized = (status || '').toLowerCase();

    if (normalized.includes('remboursable')) {
      return 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200';
    }
    if (normalized.includes('vérifier') || normalized.includes('verifier')) {
      return 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200';
    }
    if (normalized.includes('refus')) {
      return 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200';
    }
    return 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200';
  }


  
}