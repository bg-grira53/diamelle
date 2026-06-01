import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, OnChanges, SimpleChanges, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription, debounceTime, distinctUntilChanged, switchMap, of, catchError, BehaviorSubject } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';

export interface AutocompleteItem {
  id: number;
  label: string;
  [key: string]: any;
}

@Component({
  selector: 'app-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './autocomplete.component.html',
  styleUrls: ['./autocomplete.component.scss']
})
export class AutocompleteComponent implements OnInit, OnDestroy, OnChanges {
  @Input() endpoint: string = '';
  @Input() placeholder: string = '';
  @Input() allowCreate: boolean = false;
  @Input() initialValue: AutocompleteItem | null = null;
  @Input() minLength: number = 1;
  
  @Output() valueChange = new EventEmitter<AutocompleteItem | null>();
  
  @ViewChild('inputElement') inputElement!: ElementRef<HTMLInputElement>;
  
  searchTerm: string = '';
  selectedItem: AutocompleteItem | null = null;
  showCreateOption: boolean = false;
  
  // BehaviorSubjects for reactive template binding
  results$ = new BehaviorSubject<AutocompleteItem[]>([]);
  isLoading$ = new BehaviorSubject<boolean>(false);
  showDropdown$ = new BehaviorSubject<boolean>(false);
  
  private searchSubject = new Subject<string>();
  private subscription: Subscription = new Subscription();
  private endpointBase: string = '';
  private endpointParams: Record<string, string> = {};
  
  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}
  
  private parseEndpoint(): void {
    const url = new URL(this.endpoint, window.location.origin);
    const pathParts = url.pathname.split('/');
    this.endpointBase = pathParts.slice(-1)[0];
    
    url.searchParams.forEach((value, key) => {
      this.endpointParams[key] = value;
    });
  }
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialValue']) {
      const val = changes['initialValue'].currentValue;
      if (val) {
        this.selectedItem = val;
        this.searchTerm = val.label || '';
      } else {
        this.selectedItem = null;
        this.searchTerm = '';
      }
      this.cdr.markForCheck();
    }
  }

  ngOnInit(): void {
    this.parseEndpoint();
    
    if (this.initialValue) {
      this.selectedItem = this.initialValue;
      this.searchTerm = this.initialValue.label;
      this.valueChange.emit(this.selectedItem);
    }
    
    this.subscription = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(term => {
        this.isLoading$.next(true);
        const searchParams = new URLSearchParams();
        if (term.length >= this.minLength) {
          searchParams.append('search', term);
        }
        Object.entries(this.endpointParams).forEach(([key, value]) => {
          searchParams.append(key, value);
        });
        const url = `${this.endpointBase}${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
        
        return this.api.get<any[]>(url).pipe(
          switchMap(data => {
            this.isLoading$.next(false);
            // Map 'name' to 'label' if needed
            const results: AutocompleteItem[] = (data || []).map((item: any) => ({
              id: item.id,
              label: item.label || item.name || item.label,
              ...item
            }));
            this.results$.next(results);
            this.showDropdown$.next(true);
            
            // Check if we should show create option
            if (this.allowCreate && term.length >= this.minLength) {
              const hasExactMatch = results.some(r => 
                r.label.toLowerCase() === term.toLowerCase()
              );
              this.showCreateOption = !hasExactMatch;
            } else {
              this.showCreateOption = false;
            }
            
            return of(data);
          }),
          catchError(err => {
            this.isLoading$.next(false);
            this.results$.next([]);
            this.showDropdown$.next(false);
            this.showCreateOption = false;
            console.error('[Autocomplete] Error:', err);
            return of([]);
          })
        );
      })
    ).subscribe();
  }
  
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
    this.results$.complete();
    this.isLoading$.complete();
    this.showDropdown$.complete();
  }
  
  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm = value;
    this.selectedItem = null;
    this.valueChange.emit(null);
    this.showCreateOption = false;
    
    if (value.length === 0) {
      // Load all when cleared
      this.searchSubject.next('');
    } else {
      this.searchSubject.next(value);
    }
  }
  
  onFocus(): void {
    if (!this.searchTerm || this.results$.value.length > 0) {
      this.showDropdown$.next(true);
    }
    this.searchSubject.next(this.searchTerm);
  }
  
  onBlur(): void {
    setTimeout(() => {
      this.showDropdown$.next(false);
    }, 200);
  }
  
  selectItem(item: AutocompleteItem): void {
    this.selectedItem = item;
    this.searchTerm = item.label;
    this.results$.next([]);
    this.showDropdown$.next(false);
    this.showCreateOption = false;
    this.valueChange.emit(this.selectedItem);
  }
  
  createNew(): void {
    if (!this.searchTerm.trim()) return;
    
    this.isLoading$.next(true);
    const name = this.searchTerm.trim();
    
    const body: any = { name };
    Object.entries(this.endpointParams).forEach(([key, value]) => {
      body[key] = value;
    });
    
    this.api.post<any>(this.endpointBase, body).pipe(
      switchMap(created => {
        this.isLoading$.next(false);
        const newItem: AutocompleteItem = { 
          id: created.id, 
          label: created.name || created.label || name,
          ...created
        };
        this.selectedItem = newItem;
        this.searchTerm = newItem.label;
        this.results$.next([]);
        this.showDropdown$.next(false);
        this.showCreateOption = false;
        this.valueChange.emit(this.selectedItem);
        return of(newItem);
      }),
      catchError(err => {
        this.isLoading$.next(false);
        this.showCreateOption = false;
        console.error('[Autocomplete] Create error:', err);
        return of(null);
      })
    ).subscribe();
  }
  
  clear(): void {
    this.selectedItem = null;
    this.searchTerm = '';
    this.results$.next([]);
    this.showDropdown$.next(false);
    this.showCreateOption = false;
    this.valueChange.emit(null);
  }
  
  writeValue(value: AutocompleteItem | null): void {
    if (value) {
      this.selectedItem = value;
      this.searchTerm = value.label;
    } else {
      this.clear();
    }
  }
}
